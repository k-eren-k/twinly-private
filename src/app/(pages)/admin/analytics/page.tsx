import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminAnalyticsClient } from "./AdminAnalyticsClient";

export default async function AdminAnalyticsPage() {
    return (
        <div className="w-full">
            <AdminSidebar />
            <main className="flex-1 overflow-auto">
                <div className="max-w-7xl mx-auto py-8 px-6">
                    <AdminAnalyticsClient />
                </div>
            </main>
        </div>
    );
}
