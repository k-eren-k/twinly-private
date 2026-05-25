import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getInvoices } from "@/app/actions/billing";
import { InvoicesClient } from "@/components/dashboard/billing/InvoicesClient";

export default async function InvoicesPage() {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const invoices = await getInvoices();

    return <InvoicesClient invoices={invoices} />;
}

