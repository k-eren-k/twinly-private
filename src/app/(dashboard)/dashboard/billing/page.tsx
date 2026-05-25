import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSubscription, getInvoices, cancelSubscription, getPaymentMethods } from "@/app/actions/billing";
import { BillingClient } from "./_components/BillingClient";

export default async function BillingPage() {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const [subscription, allInvoices, paymentMethods] = await Promise.all([
        getSubscription(),
        getInvoices(),
        getPaymentMethods(),
    ]);

    const recentInvoices = allInvoices.slice(0, 3);
    const defaultPaymentMethod = paymentMethods.find((pm: any) => pm.isDefault) || paymentMethods[0] || null;

    return (
        <BillingClient
            subscription={subscription}
            recentInvoices={recentInvoices}
            cancelSubscription={cancelSubscription}
            paymentMethod={defaultPaymentMethod}
            allPaymentMethods={paymentMethods}
        />
    );
}
