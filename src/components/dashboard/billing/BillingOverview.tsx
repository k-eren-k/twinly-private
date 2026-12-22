"use client";

import { motion } from "framer-motion";
import { Check, CreditCard, Zap, Calendar, ArrowUpRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/components/LanguageProvider";

interface BillingOverviewProps {
    subscription: any;
    paymentMethod: any;
    onUpgrade: () => void;
    onCancel: () => void;
    onUpdatePaymentMethod: () => void;
}

export function BillingOverview({ subscription, paymentMethod, onUpgrade, onCancel, onUpdatePaymentMethod }: BillingOverviewProps) {
    const { t, language } = useLanguage();
    const isPro = subscription?.plan === "pro";
    const isProPlus = subscription?.plan === "pro_plus";
    const isEnterprise = subscription?.plan === "enterprise";
    const isFree = !isPro && !isProPlus && !isEnterprise;

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {/* Current Plan Card */}
            <Card className="col-span-2 relative overflow-hidden border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Zap className="w-48 h-48 text-indigo-500" />
                </div>

                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-xl font-bold">{t("billing.currentPlan")}</CardTitle>
                            <CardDescription>{t("billing.manageSubscription")}</CardDescription>
                        </div>
                        <Badge variant={isFree ? "secondary" : "default"} className="text-sm px-3 py-1 uppercase tracking-wide">
                            {subscription?.plan ? t(`billing.${subscription.plan}`) : t("billing.free")}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-6 relative z-10">
                    <div className="flex flex-col gap-2">
                        <div className="text-3xl font-bold flex items-baseline gap-1">
                            {subscription?.amount ? `$${subscription.amount / 100}` : "$0"}
                            <span className="text-sm font-normal text-muted-foreground">/{t("billing.month")}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {subscription?.cancelAtPeriodEnd
                                ? t("billing.endsOn")
                                : t("billing.nextBilling")}
                            <span className="font-medium text-foreground">
                                {subscription?.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString(language) : t("billing.indefinite")}
                            </span>
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{t("billing.aiGenerations")}</span>
                            <span className="font-medium">854 / 1,000</span>
                        </div>
                        <Progress value={85} className="h-2" />
                    </div>
                </CardContent>

                <CardFooter className="flex gap-3 relative z-10">
                    {isFree && (
                        <Button onClick={onUpgrade} className="bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C]">
                            {t("billing.upgradeToPro")} <ArrowUpRight className="ml-2 w-4 h-4" />
                        </Button>
                    )}
                    {!isFree && (
                        <>
                            <Button variant="outline" onClick={onUpgrade}>{t("billing.changePlan")}</Button>
                            <Button variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20" onClick={onCancel}>
                                {t("billing.cancelSubscription")}
                            </Button>
                        </>
                    )}
                </CardFooter>
            </Card>

            {/* Payment Method Card */}
            <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                <CardHeader>
                    <CardTitle className="text-lg">{t("billing.paymentMethod")}</CardTitle>
                </CardHeader>
                <CardContent>
                    {paymentMethod ? (
                        <div className="flex items-center gap-4 p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-900/50">
                            <div className="w-12 h-8 bg-zinc-200 dark:bg-zinc-700 rounded flex items-center justify-center">
                                <CreditCard className="w-5 h-5 text-zinc-500" />
                            </div>
                            <div>
                                <p className="font-medium text-sm">
                                    {paymentMethod.brand
                                        ? `${paymentMethod.brand.charAt(0).toUpperCase() + paymentMethod.brand.slice(1)} •••• ${paymentMethod.last4}`
                                        : `•••• ${paymentMethod.last4}`}
                                </p>
                                {paymentMethod.expiryMonth && paymentMethod.expiryYear && (
                                    <p className="text-xs text-muted-foreground">
                                        Expires {String(paymentMethod.expiryMonth).padStart(2, '0')}/{paymentMethod.expiryYear}
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 p-4 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-zinc-400" />
                            <p className="text-sm text-muted-foreground">{t("billing.noPaymentMethod") || "No payment method on file"}</p>
                        </div>
                    )}
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full text-xs h-9" onClick={onUpdatePaymentMethod}>
                        {t("billing.updatePaymentMethod")}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
