import { NextResponse } from "next/server";
import { checkAdminAuth } from "@/app/actions/admin-auth";

export async function POST(request: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ success: false, message: "Yetkisiz erişim." }, { status: 401 });
  }

  const body = await request.json();
  const token = typeof body?.token === "string" ? body.token.trim() : "";

  if (!token) {
    return NextResponse.json({ success: false, message: "GitHub erişim belirteci gereklidir." }, { status: 400 });
  }

  try {
    const response = await fetch("https://api.github.com/user/repos?per_page=100&affiliation=owner,collaborator", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ success: false, message: `GitHub API hatası: ${response.status}`, error: errorText }, { status: response.status });
    }

    const repos = await response.json();
    const mapped = Array.isArray(repos)
      ? repos.map((repo: any) => ({
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          private: repo.private,
          description: repo.description,
        }))
      : [];

    return NextResponse.json({ success: true, repos: mapped });
  } catch (error: any) {
    console.error("GitHub repo listeleme hatası:", error);
    return NextResponse.json({ success: false, message: "GitHub reposu alınırken bir hata oluştu." }, { status: 500 });
  }
}
