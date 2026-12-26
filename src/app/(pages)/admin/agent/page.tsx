import { redirect } from "next/navigation";
import { AdminPageWrapper } from "@/components/admin/AdminPageWrapper";
import { AdminAgentClient } from "./AdminAgentClient";
import { checkAdminAuth } from "@/app/actions/admin-auth";

export const metadata = {
  title: "AI Agent | Admin",
};

export default async function AdminAgentPage() {
  const isAdmin = await checkAdminAuth();
  if (!isAdmin) redirect("/admin-login");

  return (
        <AdminPageWrapper>
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">AI Agent</h1>
            <p className="text-sm text-zinc-400">Bu panelde repoya bağlı komutlar verin, hata düzeltme ve dosya güncellemelerini doğrudan uygulayın.</p>
          </div>
        </header>

        <div className="space-y-6">
          <AdminAgentClient />
        </div>
      </AdminPageWrapper>
  );
}
