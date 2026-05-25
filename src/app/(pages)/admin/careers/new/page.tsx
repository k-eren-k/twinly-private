import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { CareerForm } from "@/components/admin/CareerForm";

export default function NewCareerPage() {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
            <AdminSidebar />
            <main className="flex-1 p-8">
                <div className="max-w-4xl mx-auto">
                    <CareerForm />
                </div>
            </main>
        </div>
    );
}

