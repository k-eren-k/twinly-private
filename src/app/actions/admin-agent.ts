export type AdminAgentPatch = {
  path: string;
  operation: "create" | "update" | "delete";
};

export type AdminAgentResponse = {
  success: boolean;
  message: string;
  patches?: AdminAgentPatch[];
};

export async function executeAdminAgentCommand(command: string): Promise<AdminAgentResponse> {
  const response = await fetch("/api/admin/agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ command }),
    cache: "no-store",
  });

  const data = (await response.json()) as AdminAgentResponse & { message?: string };
  if (!response.ok) {
    throw new Error(data?.message || "AI Agent isteği başarısız oldu.");
  }

  return data;
}
