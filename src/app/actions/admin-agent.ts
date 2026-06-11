export type AdminAgentPatch = {
  path: string;
  operation: "create" | "update" | "delete";
};

export type AdminAgentRepo = {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  description: string | null;
};

export type AdminAgentCommitResponse = {
  success: boolean;
  message: string;
  commitHash?: string;
  pushed?: boolean;
  pushMessage?: string;
};

export type AdminAgentResponse = {
  success: boolean;
  message: string;
  patches?: AdminAgentPatch[];
};

export async function executeAdminAgentCommand(command: string, repoName?: string): Promise<AdminAgentResponse> {
  const response = await fetch("/api/admin/agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ command, repoName }),
    cache: "no-store",
  });

  const data = (await response.json()) as AdminAgentResponse & { message?: string };
  if (!response.ok) {
    throw new Error(data?.message || "AI Agent isteği başarısız oldu.");
  }

  return data;
}

export async function fetchAdminGitHubRepos(token: string): Promise<AdminAgentRepo[]> {
  const response = await fetch("/api/admin/agent/github/repos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
    cache: "no-store",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || "GitHub reposu alınırken hata oluştu.");
  }

  return data.repos || [];
}

export async function commitAdminAgentChanges(message: string, push = false): Promise<AdminAgentCommitResponse> {
  const response = await fetch("/api/admin/agent/commit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, push }),
    cache: "no-store",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || "Commit işlemi başarısız oldu.");
  }

  return data as AdminAgentCommitResponse;
}
