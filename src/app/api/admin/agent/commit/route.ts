import { NextResponse } from "next/server";
import { execSync } from "child_process";
import { checkAdminAuth } from "@/app/actions/admin-auth";

export async function POST(request: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ success: false, message: "Yetkisiz erişim." }, { status: 401 });
  }

  const body = await request.json();
  const message = typeof body?.message === "string" && body.message.trim() ? body.message.trim() : "Admin AI agent değişiklikleri";
  const push = Boolean(body?.push);
  const repoRoot = process.cwd();

  try {
    const status = execSync("git status --short --untracked-files=all", {
      cwd: repoRoot,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();

    if (!status) {
      return NextResponse.json({ success: false, message: "Commit edilecek değişiklik yok." });
    }

    execSync("git add -A", {
      cwd: repoRoot,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    });

    execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, {
      cwd: repoRoot,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    });

    const commitHash = execSync("git rev-parse HEAD", {
      cwd: repoRoot,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();

    let pushMessage: string | undefined;
    if (push) {
      try {
        pushMessage = execSync("git push", {
          cwd: repoRoot,
          encoding: "utf-8",
          stdio: ["pipe", "pipe", "ignore"],
        }).trim();
      } catch (pushError: any) {
        pushMessage = `Push başarısız oldu: ${pushError.message || pushError}`;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Commit oluşturuldu: ${commitHash}` + (pushMessage ? `
${pushMessage}` : ""),
      commitHash,
      pushed: push,
      pushMessage,
    });
  } catch (error: any) {
    console.error("Admin AI commit hatası:", error);
    return NextResponse.json({ success: false, message: error?.message || "Commit işlemi sırasında hata oluştu." }, { status: 500 });
  }
}
