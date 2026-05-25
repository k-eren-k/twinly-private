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

declare global {
    interface Window {
        Paddle?: any;
    }
}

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
        features: ["50 Links", "20 Knowledge Blocks", "Advanced Analytics", "Custom Domain", "Priority Support"]
    },
    {
        id: "pro_plus",
        name: "Pro Plus",
        price: 8,
        popular: true,
        features: ["Unlimited Links", "Unlimited Knowledge", "Full API Access", "Advanced Analytics", "Priority Support"]
    },
    {
        id: "enterprise",
        name: "Enterprise",
        price: 99,
        features: ["Everything in Pro Plus", "SSO & SAML", "Dedicated Manager", "SLA Guarantee", "Custom Integrations"]
    }
];

export function PlanUpgradeModal({ open, onOpenChange, currentPlan }: PlanUpgradeModalProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { t, language } = useLanguage();
    const { data: session } = useSession();

    const [discountCode, setDiscountCode] = useState("");
    const [discountError, setDiscountError] = useState("");
    const [appliedDiscount, setAppliedDiscount] = useState<any>(null);

    // Initialize Paddle (kept for future use once approved)
    useEffect(() => {
        if (typeof window !== 'undefined' && !window.Paddle) {
            const script = document.createElement('script');
            script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
            script.onload = () => {
                window.Paddle.Environment.set(process.env.NEXT_PUBLIC_PADDLE_ENV || 'sandbox');
                window.Paddle.Setup({ 
                    token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || 'test_token',
                    eventCallback: function(data: any) {
                        if (data.name === "checkout.completed") {
                            toast.success(t("billing.upgradeSuccess") || "Successfully upgraded plan!");
                            onOpenChange(false);
                            router.refresh();
                        }
                    }
                });
            };
            document.body.appendChild(script);
        }
    }, []);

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
        setLoading(true);
        try {
            // Bypass actual Paddle since Paddle is waiting for approval
            // Call the claimFreeTrialGift server action directly!
            const { claimFreeTrialGift } = await import("@/app/actions/billing");
            const res = await claimFreeTrialGift(planId as any);
            if (res.success) {
                toast.success(language === "tr" ? "14 Günlük Hediye Üyeliğiniz Başarıyla Tanımlandı!" : "14-Day Free Gift Subscription Activated!");
                onOpenChange(false);
                router.refresh();
                
                // Burst premium confetti!
                confetti({
                    particleCount: 150,
                    spread: 80,
                    origin: { y: 0.6 }
                });
            } else {
                toast.error(res.error || "Bir hata oluştu.");
            }
        } catch (error) {
            toast.error(t("billing.upgradeError") || "Failed to upgrade plan. Please try again.");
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4">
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
                            <div className="text-3xl font-bold my-2">${plan.price}<span className="text-sm font-normal text-muted-foreground">/{t("billing.month")}</span></div>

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
