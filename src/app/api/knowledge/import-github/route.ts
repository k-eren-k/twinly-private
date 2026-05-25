import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { GeminiProvider } from "@/lib/ai-providers";

const aiProvider = new GeminiProvider();

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { repoUrl } = await request.json();

        if (!repoUrl) {
            return NextResponse.json({ error: "Repository URL is required" }, { status: 400 });
        }

        // Parse GitHub URL
        const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
        if (!match) {
            return NextResponse.json({
                error: "Invalid GitHub URL. Format: https://github.com/owner/repo"
            }, { status: 400 });
        }

        const [, owner, repo] = match;
        const cleanRepo = repo.replace(/\.git$/, "");

        // Fetch README
        const readmeContent = await fetchGitHubFile(owner, cleanRepo, "README.md");

        if (!readmeContent) {
            return NextResponse.json({
                error: "Could not fetch README.md from repository"
            }, { status: 400 });
        }

        // Also try to fetch package.json for more context
        const packageJson = await fetchGitHubFile(owner, cleanRepo, "package.json");

        let combinedContent = `# Repository: ${owner}/${cleanRepo}\n\n`;
        combinedContent += `## README\n${readmeContent}\n\n`;

        if (packageJson) {
            try {
                const pkg = JSON.parse(packageJson);
                combinedContent += `## Package Info\n`;
                combinedContent += `Name: ${pkg.name || "N/A"}\n`;
                combinedContent += `Description: ${pkg.description || "N/A"}\n`;
                combinedContent += `Dependencies: ${Object.keys(pkg.dependencies || {}).join(", ")}\n`;
            } catch {
                // Ignore parse errors
            }
        }

        // Limit content
        const limitedContent = combinedContent.substring(0, 40000);

        // Analyze with Ollama
        const prompt = `You are a knowledge extraction expert. Analyze this GitHub repository content and extract meaningful knowledge blocks.

${limitedContent}

Generate 3-7 knowledge blocks based on the repository. Each block should:
1. Have a clear, descriptive title (max 100 chars)
2. Contain useful information about the project (max 500 chars)
3. Have a relevant category (e.g., "Project", "Technology", "API", "Feature", "Setup", etc.)
4. Have a priority score (0-100, higher = more important)

IMPORTANT: 
- Extract key information about what the project does
- Include technologies used, main features, setup instructions
- Write in the same language as the README
- Be specific and detailed

Respond ONLY with valid JSON in this exact format:
{
  "repoName": "${owner}/${cleanRepo}",
  "blocks": [
    {
      "title": "Block title here",
      "content": "Detailed content about the project...",
      "category": "Category Name",
      "priority": 75
    }
  ]
}`;

        const result = await aiProvider.generateResponse([{ role: "user", content: prompt }], "You are a knowledge extraction expert. Return only valid JSON.");
        const responseText = result.text;

        // Parse JSON from response
        let parsed;
        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                parsed = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error("No JSON found in response");
            }
        } catch (parseError) {
            console.error("JSON parse error:", parseError);
            return NextResponse.json({
                error: "AI response parsing failed"
            }, { status: 500 });
        }

        // Validate and clean blocks
        if (!parsed.blocks || !Array.isArray(parsed.blocks)) {
            return NextResponse.json({
                error: "Invalid response format from AI"
            }, { status: 500 });
        }

        const cleanedBlocks = parsed.blocks
            .filter((block: any) => block.title && block.content)
            .map((block: any) => ({
                title: String(block.title).substring(0, 100),
                content: String(block.content).substring(0, 2000),
                category: String(block.category || "GitHub").substring(0, 50),
                priority: Math.min(100, Math.max(0, Number(block.priority) || 50)),
            }));

        return NextResponse.json({
            success: true,
            repoUrl,
            repoName: `${owner}/${cleanRepo}`,
            blocksGenerated: cleanedBlocks.length,
            blocks: cleanedBlocks,
        });

    } catch (error: any) {
        console.error("GitHub import error:", error);
        return NextResponse.json({
            error: error.message || "Import failed"
        }, { status: 500 });
    }
}

async function fetchGitHubFile(owner: string, repo: string, path: string): Promise<string | null> {
    try {
        // Try main branch first, then master
        for (const branch of ["main", "master"]) {
            const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;
            const response = await fetch(url);

            if (response.ok) {
                return await response.text();
            }
        }
        return null;
    } catch {
        return null;
    }
}

