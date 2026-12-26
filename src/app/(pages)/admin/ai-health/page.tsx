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
        <div className="w-full">
            <AdminSidebar />
            <main className="w-full">
                <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">AI Health Monitor</h1>
                        <p className="text-xs text-muted-foreground">Monitor and test your AI API keys</p>
                    </div>
                </header>

                <div className="space-y-6">
                    <AIHealthClient initialData={initialData} />
                </div>
            </main>
        </div>
    );
}
