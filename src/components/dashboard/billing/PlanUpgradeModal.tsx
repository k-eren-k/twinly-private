"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { upgradePlan } from "@/app/actions/billing";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { validateDiscountCode } from "@/app/actions/discounts";
import { useSession } from "next-auth/react";
import confetti from "canvas-confetti";
import { usePaddle } from "@/components/PaddleProvider";
import {
    normalizePaddlePriceId,
    isValidPaddlePriceId,
    DEFAULT_PADDLE_PRO_PRICE_ID,
    DEFAULT_PADDLE_PRO_YEARLY_PRICE_ID,
    DEFAULT_PADDLE_PRO_PLUS_PRICE_ID,
    DEFAULT_PADDLE_PRO_PLUS_YEARLY_PRICE_ID,
    DEFAULT_PADDLE_ENTERPRISE_PRICE_ID,
    DEFAULT_PADDLE_ENTERPRISE_YEARLY_PRICE_ID,
} from "@/lib/paddle-utils";

interface PlanUpgradeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentPlan: string;
}

const plans = [
    {
        id: "pro",
        name: "Pro",
        price: 4,
        yearlyPrice: 3,
        features: ["50 Links", "20 Knowledge Blocks", "Advanced Analytics", "Custom Domain", "Priority Support"]
    },
    {
        id: "pro_plus",
        name: "Pro Plus",
        price: 8,
        yearlyPrice: 6.33,
        popular: true,
        features: ["Unlimited Links", "Unlimited Knowledge", "Full API Access", "Advanced Analytics", "Priority Support"]
    },
    {
        id: "enterprise",
        name: "Enterprise",
        price: 99,
        yearlyPrice: 79.16,
        features: ["Everything in Pro Plus", "SSO & SAML", "Dedicated Manager", "SLA Guarantee", "Custom Integrations"]
    }
];

export function PlanUpgradeModal({ open, onOpenChange, currentPlan }: PlanUpgradeModalProps) {
    const [loading, setLoading] = useState(false);
    const [isYearly, setIsYearly] = useState(false);
    const router = useRouter();
    const { t, language } = useLanguage();
    const { data: session } = useSession();

    const [discountCode, setDiscountCode] = useState("");
    const [discountError, setDiscountError] = useState("");
    const [appliedDiscount, setAppliedDiscount] = useState<any>(null);

    const paddle = usePaddle();

    const handleApplyDiscount = async () => {
        if (!discountCode) return;
        setLoading(true);
        setDiscountError("");
        try {
            const res = await validateDiscountCode(discountCode);
            if (res.success) {
                setAppliedDiscount(res.discount);
                toast.success("İndirim kodu başarıyla uygulandı!");
            } else {
                setDiscountError(res.error || "Geçersiz indirim kodu");
            }
        } catch (error) {
            setDiscountError("İndirim kodu doğrulanamadı.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpgrade = async (planId: string) => {
        let priceId = "";
        if (isYearly) {
            if (planId === "pro") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_YEARLY_PRICE_ID || DEFAULT_PADDLE_PRO_YEARLY_PRICE_ID;
            if (planId === "pro_plus") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PLUS_YEARLY_PRICE_ID || DEFAULT_PADDLE_PRO_PLUS_YEARLY_PRICE_ID;
            if (planId === "enterprise") priceId = process.env.NEXT_PUBLIC_PADDLE_ENTERPRISE_YEARLY_PRICE_ID || DEFAULT_PADDLE_ENTERPRISE_YEARLY_PRICE_ID;
        } else {
            if (planId === "pro") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID || DEFAULT_PADDLE_PRO_PRICE_ID;
            if (planId === "pro_plus") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PLUS_PRICE_ID || DEFAULT_PADDLE_PRO_PLUS_PRICE_ID;
            if (planId === "enterprise") priceId = process.env.NEXT_PUBLIC_PADDLE_ENTERPRISE_PRICE_ID || DEFAULT_PADDLE_ENTERPRISE_PRICE_ID;
        }

        priceId = normalizePaddlePriceId(priceId);

        if (!priceId || !isValidPaddlePriceId(priceId)) {
            console.error("Invalid Paddle priceId:", priceId);
            toast.error(language === "tr" ? "Fiyatlandırma yapılandırması eksik." : "Pricing configuration missing.");
            return;
        }

        const customer = session?.user?.email ? { email: session.user.email } : undefined;

        setLoading(true);
        try {
            paddle?.Checkout.open({
                items: [{ priceId: priceId, quantity: 1 }],
                customer,
                discountId: appliedDiscount?.paddleDiscountId || undefined
            });
            onOpenChange(false);
        } catch (error) {
            toast.error(t("billing.upgradeError") || "Failed to open checkout. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800">
                <DialogHeader>
                    <DialogTitle>{t("billing.upgradeTitle") || "Upgrade your plan"}</DialogTitle>
                    <DialogDescription>
                        {t("billing.upgradeDescription") || "Choose the plan that best fits your needs."}
                    </DialogDescription>
                </DialogHeader>

                {/* Billing Cycle Toggle */}
                <div className="flex items-center justify-center gap-4 py-3 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                    <span className={`text-sm ${!isYearly ? "font-semibold text-indigo-600 dark:text-indigo-400" : "text-muted-foreground"}`}>Aylık</span>
                    <button
                        onClick={() => setIsYearly(!isYearly)}
                        className="relative w-12 h-6 bg-zinc-200 dark:bg-zinc-800 rounded-full p-1 transition-all duration-300 hover:ring-4 ring-indigo-500/10"
                    >
                        <div
                            className={`w-4 h-4 bg-indigo-600 rounded-full shadow-sm transition-transform duration-300 ${isYearly ? "translate-x-6" : ""}`}
                        />
                    </button>
                    <span className={`text-sm flex items-center gap-2 ${isYearly ? "font-semibold text-indigo-600 dark:text-indigo-400" : "text-muted-foreground"}`}>
                        Yıllık
                        <span className="bg-emerald-500/10 text-emerald-500 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/20">
                            -20% İndirim
                        </span>
                    </span>
                </div>

                <div className="mb-4 bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <h4 className="text-sm font-semibold mb-2">İndirim Kodu</h4>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex h-10 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Kodunuzu girin..."
                            value={discountCode}
                            onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                            disabled={!!appliedDiscount}
                        />
                        <Button variant="secondary" onClick={handleApplyDiscount} disabled={loading || !discountCode || !!appliedDiscount}>
                            Uygula
                        </Button>
                    </div>
                    {discountError && <p className="text-xs text-red-500 mt-2">{discountError}</p>}
                    {appliedDiscount && (
                        <p className="text-xs text-emerald-500 mt-2 font-medium">
                            {appliedDiscount.code} kodu uygulandı! ({appliedDiscount.discountType === 'percentage' ? `%${appliedDiscount.amount}` : `$${appliedDiscount.amount}`} indirim)
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`relative p-6 rounded-xl border-2 transition-all cursor-pointer hover:border-indigo-500/50 ${currentPlan === plan.id
                                ? "border-indigo-500 bg-indigo-50/10"
                                : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50"
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                                        {t("billing.popular") || "POPULAR"}
                                    </span>
                                </div>
                            )}
                            <h3 className="font-bold text-lg">{plan.name}</h3>
                            <div className="text-3xl font-bold my-2">
                                ${isYearly ? plan.yearlyPrice : plan.price}
                                <span className="text-sm font-normal text-muted-foreground">/{t("billing.month")}</span>
                            </div>
                            {isYearly && (
                                <p className="text-[10px] text-emerald-500 font-medium -mt-2 mb-2">
                                    Yıllık faturalandırılır (${plan.id === "pro" ? "36" : plan.id === "pro_plus" ? "76" : "950"}/yıl)
                                </p>
                            )}

                            <ul className="space-y-2 mt-4 mb-6">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="text-sm flex items-center gap-2 text-muted-foreground">
                                        <Check className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Button
                                className="w-full"
                                disabled={currentPlan === plan.id || loading}
                                variant={currentPlan === plan.id ? "outline" : "default"}
                                onClick={() => handleUpgrade(plan.id)}
                            >
                                {currentPlan === plan.id
                                    ? (t("billing.currentPlanLabel") || "Current Plan")
                                    : loading
                                        ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("billing.processing") || "Processing..."}</>)
                                        : (t("billing.upgrade") || "Upgrade")}
                            </Button>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
