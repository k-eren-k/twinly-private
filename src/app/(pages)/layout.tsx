import { PageStatusGuard } from "@/components/PageStatusGuard";

export default function PagesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <PageStatusGuard>
            {children}
        </PageStatusGuard>
    );
}

