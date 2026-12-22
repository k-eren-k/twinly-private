import { auth } from "@/lib/auth";
import { checkAdminAuth } from "@/app/actions/admin-auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AIHealthClient } from "./AIHealthClient";
import { getAdminAPIHealth, type APIHealthPayload } from "@/app/actions/admin-dashboard";

export const metadata = {
    title: "AI Health Dashboard | Admin",
};

export default async function AIHealthPage() {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) redirect("/admin-login");

    const initialData: APIHealthPayload = await getAdminAPIHealth();

    return (
        <div className="min-h-screen bg-background text-zinc-100 flex font-sans">
            <AdminSidebar />
            <main className="flex-1 min-h-screen flex flex-col relative overflow-hidden">
                <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">AI Health Monitor</h1>
                        <p className="text-xs text-zinc-500">Monitor and test your AI API keys</p>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto w-full">
                    <AIHealthClient initialData={initialData} />
                </div>
            </main>
        </div>
    );
}
