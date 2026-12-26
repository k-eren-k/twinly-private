import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Database, FileUp, Link as LinkIcon, Sparkles, BarChart3, Search } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface KnowledgeSidebarProps {
    activeTab: string;
    setActiveTab: (tab: 'nodes' | 'files' | 'web' | 'analytics' | 'playground') => void;
}

export function KnowledgeSidebar({ activeTab, setActiveTab }: KnowledgeSidebarProps) {
    const { t } = useLanguage();

    const tabs = [
        { id: 'nodes', label: t("knowledge.tabNodes"), icon: Database, desc: t("knowledge.tabNodesDesc") },
        { id: 'files', label: t("knowledge.tabFiles"), icon: FileUp, desc: t("knowledge.tabFilesDesc") },
        { id: 'web', label: t("knowledge.tabWeb"), icon: LinkIcon, desc: t("knowledge.tabWebDesc") },
        { id: 'analytics', label: t("knowledge.tabAnalytics"), icon: BarChart3, desc: t("knowledge.tabAnalyticsDesc") },
        { id: 'playground', label: t("knowledge.tabPlayground"), icon: Search, desc: t("knowledge.tabPlaygroundDesc") },
    ] as const;

    return (
        <div className="sticky top-20 z-30 mb-6 lg:static lg:col-span-3 lg:top-8 lg:mb-0 lg:z-auto">
            <div className="rounded-[24px] bg-white/80  p-2 shadow-sm dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/50 lg:rounded-[40px] lg:border-none lg:bg-white lg:dark:bg-zinc-900">
                <nav className="flex flex-col space-y-2 lg:space-y-2 scrollbar-hide">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "group relative flex w-full items-center gap-2 rounded-[20px] px-3 py-2 text-sm font-medium transition-all outline-none lg:gap-4 lg:rounded-[32px] lg:px-5 lg:py-4",
                                activeTab === tab.id
                                    ? "text-zinc-900 dark:text-white"
                                    : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                            )}
                        >
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeKnowledgeTab"
                                    className="absolute inset-0 rounded-[20px] bg-zinc-100 dark:bg-zinc-800 lg:rounded-[32px]"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}

                            <div className={cn(
                                "relative z-10 flex h-7 w-7 items-center justify-center rounded-xl transition-colors lg:h-10 lg:w-10 lg:rounded-xl",
                                activeTab === tab.id
                                    ? "bg-white text-black shadow-sm dark:bg-zinc-700 dark:text-white"
                                    : "bg-zinc-100 dark:bg-zinc-800/50"
                            )}>
                                <tab.icon className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                            </div>

                            <div className="relative z-10 flex flex-col items-start text-left">
                                <span className="font-bold leading-tight text-xs lg:text-sm">{tab.label}</span>
                                <span className="text-[11px] font-medium opacity-60 mt-0.5 hidden xl:block">{tab.desc}</span>
                            </div>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
}

