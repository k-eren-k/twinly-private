import { CareerForm } from "@/components/admin/CareerForm";
import { getCareerById } from "@/app/actions/careers";
import { notFound } from "next/navigation";

interface PageProps {
    params: Promise<{ id: string }>;
}

import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function EditCareerPage(props: PageProps) {
    const params = await props.params;
    const { data: career } = await getCareerById(params.id);

    if (!career) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
            <AdminSidebar />
            <main className="flex-1 p-8">
                <div className="max-w-4xl mx-auto">
                    <CareerForm initialData={career} />
                </div>
            </main>
        </div>
    );
}
