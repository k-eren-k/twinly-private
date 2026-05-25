import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { User, Shield, CreditCard, Sliders, Webhook, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface SettingsSidebarProps {
    activeTab: string;
    setActiveTab: (tab: 'profile' | 'security' | 'billing' | 'preferences' | 'danger') => void;
}

export function SettingsSidebar({ activeTab, setActiveTab }: SettingsSidebarProps) {
    const { t } = useLanguage();

    const tabs = [
        { id: 'profile', label: t("settings.tabProfile"), icon: User, desc: t("settings.tabProfileDesc") },
        { id: 'security', label: t("settings.tabSecurity"), icon: Shield, desc: t("settings.tabSecurityDesc") },
        { id: 'billing', label: t("settings.tabBilling"), icon: CreditCard, desc: t("settings.tabBillingDesc") },
        { id: 'preferences', label: t("settings.tabPreferences"), icon: Sliders, desc: t("settings.tabPreferencesDesc") },
        { id: 'danger', label: t("settings.tabDanger"), icon: AlertTriangle, desc: t("settings.tabDangerDesc") },
    ] as const;

    return (
        <div className="sticky top-20 z-30 mb-6 lg:static lg:col-span-3 lg:top-8 lg:mb-0 lg:z-auto">
            <div className="rounded-[24px] bg-white/80 backdrop-blur-md p-2 shadow-sm dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/50 lg:rounded-[40px] lg:border-none lg:bg-white lg:dark:bg-zinc-900">
                <nav className="flex flex-col space-y-2 lg:space-y-2 scrollbar-hide">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "group relative flex w-full items-center gap-2 rounded-[20px] px-3 py-2 text-sm font-medium transition-all outline-none lg:gap-4 lg:rounded-[32px] lg:px-5 lg:py-4",
                                activeTab === tab.id
                                    ? tab.id === 'danger' ? "text-red-900 dark:text-red-100" : "text-zinc-900 dark:text-white"
                                    : tab.id === 'danger' ? "text-red-500 hover:bg-red-50 hover:text-red-900 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-100" : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                            )}
                        >
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeSettingsTab"
                                    className={cn(
                                        "absolute inset-0 rounded-[20px] lg:rounded-[32px]",
                                        tab.id === 'danger' ? "bg-red-50 dark:bg-red-950/30" : "bg-zinc-100 dark:bg-zinc-800"
                                    )}
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}

                            <div className={cn(
                                "relative z-10 flex h-7 w-7 items-center justify-center rounded-xl transition-colors lg:h-10 lg:w-10 lg:rounded-2xl",
                                activeTab === tab.id
                                    ? tab.id === 'danger' ? "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400" : "bg-white text-black shadow-sm dark:bg-zinc-700 dark:text-white"
                                    : tab.id === 'danger' ? "bg-red-50 dark:bg-zinc-800/50 text-red-500" : "bg-zinc-100 dark:bg-zinc-800/50"
                            )}>
                                <tab.icon className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                            </div>

                            <div className="relative z-10 flex flex-col items-start text-left">
                                <span className={cn(
                                    "font-bold leading-tight text-xs lg:text-sm",
                                    tab.id === 'danger' && "text-red-600 dark:text-red-400"
                                )}>{tab.label}</span>
                                <span className={cn(
                                    "text-[11px] font-medium opacity-60 mt-0.5 hidden lg:block",
                                    tab.id === 'danger' && "text-red-500 dark:text-red-400"
                                )}>{tab.desc}</span>
                            </div>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
}
