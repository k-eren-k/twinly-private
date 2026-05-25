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
        <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">AI Agent</h1>
            <p className="text-sm text-zinc-400">Bu panelde repoya bağlı komutlar verin, hata düzeltme ve dosya güncellemelerini doğrudan uygulayın.</p>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          <AdminAgentClient />
        </div>
      </AdminPageWrapper>
  );
}
