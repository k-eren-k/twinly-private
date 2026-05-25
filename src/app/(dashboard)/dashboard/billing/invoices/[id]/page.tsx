import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getInvoices } from "@/app/actions/billing";
import { InvoiceDetailClient } from "@/components/dashboard/billing/InvoiceDetailClient";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const { id } = await params;

    // In a real app we'd have getInvoice(id), but for simulation we filter
    const invoices = await getInvoices();
    const invoice = invoices.find((inv: any) => inv.id === id);

    return <InvoiceDetailClient invoice={invoice} user={session.user} />;
}
