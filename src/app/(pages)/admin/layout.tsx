import { AdminAuthProvider } from "@/components/admin/AdminAuthProvider";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <AdminAuthProvider>
            <div className="admin-root min-h-screen bg-background text-foreground">
                <AdminShell>{children}</AdminShell>
            </div>
        </AdminAuthProvider>
    );
}
