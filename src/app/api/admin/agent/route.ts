import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import path from "path";
import fs from "fs/promises";
import { execSync } from "child_process";
import { AI_CONFIG } from "@/lib/ai-config";
import { GeminiProvider, OpenAIProvider, OllamaProvider } from "@/lib/ai-providers";
import { sanitizeAIJSON } from "@/lib/ai-utils";
import { checkAdminAuth } from "@/app/actions/admin-auth";

interface AgentPatch {
  path: string;
  operation: "create" | "update" | "delete";
  content?: string;
}

interface AgentResponse {
  action: "apply_patch" | "chat_response";
  message: string;
  patches?: AgentPatch[];
}

function normalizePath(repoRoot: string, relativePath: string) {
  const sanitized = relativePath.startsWith("/") ? relativePath.slice(1) : relativePath;
  const filePath = path.resolve(repoRoot, sanitized);
  if (!filePath.startsWith(repoRoot)) {
    throw new Error("Invalid repository path: " + relativePath);
  }
  return filePath;
}

async function readOptionalFile(repoRoot: string, relativePath: string) {
  try {
    const filePath = normalizePath(repoRoot, relativePath);
    return await fs.readFile(filePath, "utf-8");
  } catch {
    return null;
  }
}

function excerpt(text: string, length = 2200) {
  if (!text) return "";
  if (text.length <= length) return text;
  return `${text.slice(0, length)}\n\n... (truncated)`;
}

async function getRepoStatus(repoRoot: string) {
  const gitStatus = await (async () => {
    try {
      return execSync("git status --short --untracked-files=all", { cwd: repoRoot, encoding: "utf-8", stdio: ["pipe", "pipe", "ignore"] }).trim();
    } catch {
      return "Unable to read git status.";
    }
  })();

  const gitRemote = await (async () => {
    try {
      return execSync("git remote -v", { cwd: repoRoot, encoding: "utf-8", stdio: ["pipe", "pipe", "ignore"] }).trim();
    } catch {
      return "Unable to read git remotes.";
    }
  })();

  return { gitStatus, gitRemote };
}

async function getRepositoryOverview(repoRoot: string) {
  const filePaths = [
    "package.json",
    "tsconfig.json",
    "next.config.ts",
    "tailwind.config.js",
    "src/components/admin/AdminSidebar.tsx",
    "src/app/(pages)/admin/control/page.tsx",
    "src/app/(pages)/admin/ai-health/page.tsx",
    "src/app/actions/admin-agent.ts",
    "src/lib/ai-providers.ts",
  ];

  const contents = await Promise.all(
    filePaths.map(async (filePath) => ({
      path: filePath,
      snippet: excerpt((await readOptionalFile(repoRoot, filePath)) || "", 2800),
    }))
  );

  const packageJson = await readOptionalFile(repoRoot, "package.json");
  const packageData = packageJson ? JSON.parse(packageJson) : null;

  return {
    repoRoot,
    packageScripts: packageData?.scripts || {},
    packageDependencies: { ...packageData?.dependencies, ...packageData?.devDependencies },
    adminFiles: contents,
  };
}

async function applyPatch(repoRoot: string, patch: AgentPatch) {
  const filePath = normalizePath(repoRoot, patch.path);
  if (patch.operation === "delete") {
    await fs.rm(filePath, { force: true });
    return { path: patch.path, operation: patch.operation };
  }

  if (!patch.content) {
    throw new Error(`Patch content missing for ${patch.path}`);
  }

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, patch.content, "utf-8");
  return { path: patch.path, operation: patch.operation };
}

async function chooseProviders() {
  const providers = [];
  if (AI_CONFIG.GEMINI.API_KEYS.length > 0) providers.push(new GeminiProvider());
  if (AI_CONFIG.OPENAI.API_KEY) providers.push(new OpenAIProvider());
  if (AI_CONFIG.OLLAMA.BASE_URL) providers.push(new OllamaProvider());
  return providers;
}

export async function POST(request: Request) {
  try {
    if (!(await checkAdminAuth())) {
      return NextResponse.json({ success: false, message: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await request.json();
    const command = typeof body.command === "string" ? body.command.trim() : "";
    const repoName = typeof body.repoName === "string" ? body.repoName.trim() : "";
    if (!command) {
      return NextResponse.json({ success: false, message: "Komut boş olamaz." }, { status: 400 });
    }

    const repoRoot = process.cwd();
    const repoStatus = await getRepoStatus(repoRoot);
    const repositoryOverview = await getRepositoryOverview(repoRoot);
    const providers = await chooseProviders();

    if (providers.length === 0) {
      return NextResponse.json({ success: false, message: "Hiçbir AI sağlayıcısı yapılandırılmamış. Lütfen OPENAI_API_KEY, GOOGLE_API_KEYS veya OLLAMA_URL ayarlayın." }, { status: 500 });
    }

    const systemInstruction = `You are an expert repository AI assistant with direct access to the Twinly repo. The user wants you to inspect the repo, find bugs, fix issues, and directly apply changes when needed.

When you can resolve the command by editing files, output only JSON with the following schema:
{
  "action": "apply_patch",
  "message": "Short summary",
  "patches": [
    { "path": "src/path/to/file.tsx", "operation": "update" | "create" | "delete", "content": "...file contents..." }
  ]
}

If no file changes are necessary, output only JSON with:
{
  "action": "chat_response",
  "message": "Short answer"
}

Do not include markdown or any text outside the JSON object.
Always keep file paths relative to the repository root. If you modify files, ensure the content is clean and the file can be saved as UTF-8 text.
`; 

    const repoSummary = `Repo status:
${repoStatus.gitStatus}

Git remotes:
${repoStatus.gitRemote}

Package scripts:
${JSON.stringify(repositoryOverview.packageScripts, null, 2)}

Dependencies:
${JSON.stringify(repositoryOverview.packageDependencies, null, 2)}

Admin files available for review:
${repositoryOverview.adminFiles.map((file) => `- ${file.path} (${file.snippet.length} chars)`).join("\n")}

If the user asks to inspect or fix the repository, use the files above and make precise patch edits. Do not invent file paths outside the repo. Use the actual file names. If a file does not exist and the user wants a new feature, create it.`;

    const repoContext = repoName ? `Bağlı GitHub repo: ${repoName}\n\n` : "";
    const userPrompt = `User command: ${command}\n\n${repoContext}${repoSummary}`;

    let aiResult;
    let lastError: any;

    for (const provider of providers) {
      try {
        aiResult = await provider.generateResponse(
          [{ role: "user", content: userPrompt }],
          systemInstruction
        );
        break;
      } catch (error: any) {
        lastError = error;
      }
    }

    if (!aiResult) {
      return NextResponse.json({ success: false, message: `AI sağlayıcıları başarısız oldu: ${lastError?.message || "Bilinmeyen hata"}` }, { status: 500 });
    }

    const parsed = sanitizeAIJSON(aiResult.text) as AgentResponse | null;
    const response = parsed ?? { action: "chat_response", message: aiResult.text };

    if (response.action === "apply_patch") {
      if (!Array.isArray(response.patches) || response.patches.length === 0) {
        return NextResponse.json({ success: false, message: "AI apply_patch yanıtı geçersiz. Patch listesi yok." }, { status: 500 });
      }

      const applied: AgentPatch[] = [];
      for (const patch of response.patches) {
        if (!patch.path || !patch.operation) continue;
        applied.push(await applyPatch(repoRoot, patch));
      }

      const summary = response.message || `Uygulanan ${applied.length} değişiklik.`;
      return NextResponse.json({ success: true, message: summary, patches: applied });
    }

    return NextResponse.json({ success: true, message: response.message || aiResult.text, patches: [] });
  } catch (error: any) {
    console.error("Admin AI Agent Error:", error);
    return NextResponse.json({ success: false, message: "AI Agent çalışırken bir hata oluştu." }, { status: 500 });
  }
}
