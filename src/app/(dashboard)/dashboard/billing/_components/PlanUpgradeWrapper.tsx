"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { BillingOverview } from "@/components/dashboard/billing/BillingOverview";
import { PlanUpgradeModal } from "@/components/dashboard/billing/PlanUpgradeModal";
import { PaymentMethodModal } from "@/components/dashboard/billing/PaymentMethodModal";

export function PlanUpgradeWrapper({
    subscription,
    cancelSubscription,
    paymentMethod,
    allPaymentMethods
}: {
    subscription: any;
    cancelSubscription: any;
    paymentMethod: any;
    allPaymentMethods: any[];
}) {
    const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const router = useRouter();
    const { t } = useLanguage();

    const handleCancel = async () => {
        if (confirm(t("billing.cancelConfirm"))) {
            try {
                await cancelSubscription();
                toast.success(t("billing.cancelSuccess"));
                router.refresh();
            } catch (error) {
                toast.error(t("billing.cancelError"));
            }
        }
    };

    return (
        <>
            <BillingOverview
                subscription={subscription}
                paymentMethod={paymentMethod}
                onUpgrade={() => setUpgradeModalOpen(true)}
                onCancel={handleCancel}
                onUpdatePaymentMethod={() => setPaymentModalOpen(true)}
            />
            <PlanUpgradeModal
                open={upgradeModalOpen}
                onOpenChange={setUpgradeModalOpen}
                currentPlan={subscription?.plan || "free"}
            />
            <PaymentMethodModal
                open={paymentModalOpen}
                onOpenChange={setPaymentModalOpen}
                paymentMethods={allPaymentMethods}
            />
        </>
    );
}
