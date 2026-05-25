import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminAnalyticsClient } from "./AdminAnalyticsClient";

export default async function AdminAnalyticsPage() {
    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
            <AdminSidebar />
            <main className="flex-1 overflow-auto">
                <div className="max-w-7xl mx-auto py-8 px-6">
                    <AdminAnalyticsClient />
                </div>
            </main>
        </div>
    );
}
