"use client";

import { BillingHeader } from "./BillingHeader";
import { PlanUpgradeWrapper } from "./PlanUpgradeWrapper";
import { RecentInvoices } from "./RecentInvoices";

interface BillingClientProps {
    subscription: any;
    recentInvoices: any[];
    cancelSubscription: any;
    paymentMethod: any;
    allPaymentMethods: any[];
}

export function BillingClient({ subscription, recentInvoices, cancelSubscription, paymentMethod, allPaymentMethods }: BillingClientProps) {
    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <BillingHeader />
            <PlanUpgradeWrapper
                subscription={subscription}
                cancelSubscription={cancelSubscription}
                paymentMethod={paymentMethod}
                allPaymentMethods={allPaymentMethods}
            />
            <RecentInvoices invoices={recentInvoices} />
        </div>
    );
}
