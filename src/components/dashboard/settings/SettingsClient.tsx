"use client";

import { useState } from "react";
import { User } from "next-auth";
import { useLanguage } from "@/components/LanguageProvider";
import { SettingsSidebar } from "./SettingsSidebar";
import { ProfileSettings } from "./ProfileSettings";
import { SecuritySettings } from "./SecuritySettings";
import { BillingSettings } from "./BillingSettings";
import { PreferencesSettings } from "./PreferencesSettings";
import { DangerZone } from "./DangerZone";
import { motion, AnimatePresence } from "framer-motion";
import { LanguageSelector } from "@/components/dashboard/shared/LanguageSelector";

interface SettingsClientProps {
    user: User & { 
        isPremium: boolean; 
        tier: string; 
        subscriptionEndsAt?: Date | null; 
        twoFactorEnabled: boolean;
        profile: any;
    };
}

export function SettingsClient({ user }: SettingsClientProps) {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'billing' | 'preferences' | 'danger'>('profile');

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                {/* HEADER */}
                <div className="lg:col-span-12">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-zinc-100">
                            {t("settings.title") || "Settings"}
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-zinc-400">
                            {t("settings.subtitle") || "Manage your account settings and preferences"}
                        </p>
                    </div>
                </div>



                {/* LEFT SIDEBAR: NAVIGATION */}
                <SettingsSidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />

                {/* RIGHT CONTENT: DYNAMIC */}
                <div className="lg:col-span-9 space-y-6 relative overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="relative overflow-hidden rounded-[32px] border border-zinc-200/60 bg-white/60 p-6 sm:p-8 dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-xl shadow-sm min-h-[500px]"
                        >
                            {activeTab === 'profile' && <ProfileSettings user={user} />}
                            {activeTab === 'security' && <SecuritySettings user={user} />}
                            {activeTab === 'billing' && <BillingSettings user={user} />}
                            {activeTab === 'preferences' && <PreferencesSettings user={user} />}
                            {activeTab === 'danger' && <DangerZone />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
