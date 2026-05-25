"use client";

import { User } from "next-auth";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { format } from "date-fns";
import { CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

interface BillingSettingsProps {
    user: User & { isPremium: boolean; tier: string; subscriptionEndsAt?: Date | null };
}

export function BillingSettings({ user }: BillingSettingsProps) {
    const { t } = useLanguage();

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-zinc-100">
                    {t("settings.billing.title") || "Subscription Plan"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                    {t("settings.billing.desc") || "Manage your subscription, billing history, and payment methods."}
                </p>
            </div>

            <div className={`p-6 sm:p-8 rounded-2xl border ${user.isPremium ? 'border-primary/20 bg-primary/5 dark:bg-primary/10' : 'border-zinc-100 bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/30'}`}>
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-lg capitalize">{user.tier || "Free"} Plan</h4>
                            {user.isPremium ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2.5 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {t("settings.billing.active") || "Active"}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-200 dark:bg-zinc-800 dark:text-gray-400 px-2.5 py-0.5 rounded-full">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    {t("settings.billing.freeForever") || "Free Forever"}
                                </span>
                            )}
                        </div>

                        {user.isPremium && user.subscriptionEndsAt && (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2">
                                {(t("settings.billing.renewOn") || "Your subscription will renew on {{date}}").replace("{{date}}", format(new Date(user.subscriptionEndsAt), "MMMM d, yyyy"))}
                            </p>
                        )}

                        {!user.isPremium && (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2">
                                {t("settings.billing.upgradeToPremium") || "Upgrade to Premium to unlock full analytics, custom domains, and more."}
                            </p>
                        )}
                    </div>

                </div>

                <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800/50 flex flex-col sm:flex-row sm:items-center justify-between">
                    <p className="text-sm text-gray-500">
                        {user.isPremium
                            ? (t("settings.billing.managePayment") || "Manage your payment method and billing history.")
                            : (t("settings.billing.readyForMore") || "Ready for more features?")}
                    </p>

                    <Link href="/dashboard/billing">
                        <Button variant={user.isPremium ? "outline" : "default"} className="h-11 rounded-xl w-full sm:w-auto mt-4 sm:mt-0">
                            {user.isPremium ? (t("settings.billing.manageBilling") || "Manage Billing") : (t("settings.billing.upgradePlan") || "Upgrade Plan")}
                        </Button>
                    </Link>

                </div>
            </div>
        </div>
    );
}
