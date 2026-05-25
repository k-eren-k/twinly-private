import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";

interface AnalyticsHeaderProps {
    timeRange: '7d' | '30d' | '90d';
    setTimeRange: (range: '7d' | '30d' | '90d') => void;
}

export function AnalyticsHeader({ timeRange, setTimeRange }: AnalyticsHeaderProps) {
    const { t } = useLanguage();

    return (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
                <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white lg:text-5xl"
                >
                    {t("analytics.title")}
                </motion.h1>
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-3 flex items-center gap-3"
                >
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <span className="mr-2 relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        Canlı Veri
                    </span>
                    <span className="text-lg text-zinc-500 dark:text-zinc-400">{t("analytics.subtitle")}</span>
                </motion.div>
            </div>
            <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-full border border-zinc-200 dark:border-zinc-800">
                {(['7d', '30d', '90d'] as const).map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={cn(
                            "relative rounded-full px-6 py-2 text-sm font-bold transition-all duration-300",
                            timeRange === range
                                ? "bg-white dark:bg-zinc-900 text-black dark:text-white shadow-sm"
                                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                        )}
                    >
                        {range === '7d' ? t("analytics.7d") : range === '30d' ? t("analytics.30d") : t("analytics.90d")}
                    </button>
                ))}
            </div>
        </div>
    );
}

