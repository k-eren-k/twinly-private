import { AdminAuthProvider } from "@/components/admin/AdminAuthProvider";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminAuthProvider>
            <div className="admin-root min-h-screen bg-background text-zinc-100">
                <div className="max-w-full lg:max-w-[1200px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
                    {children}
                </div>
            </div>
        </AdminAuthProvider>
    );
}
