import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { CareerForm } from "@/components/admin/CareerForm";

export default function NewCareerPage() {
    return (
        <div className="w-full">
            <AdminSidebar />
            <main className="flex-1 p-8">
                <div className="max-w-4xl mx-auto">
                    <CareerForm />
                </div>
            </main>
        </div>
    );
}

