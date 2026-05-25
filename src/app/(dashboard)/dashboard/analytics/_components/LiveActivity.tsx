import { Activity, Monitor, Smartphone } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function LiveActivity({ data }: { data: any }) {
    const { t } = useLanguage();

    return (
        <BentoCard delay={0.5} className="h-[450px] flex flex-col">
            <div className="mb-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                        <Activity className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white">{t("analytics.liveActivity")}</h3>
                        <p className="text-xs text-zinc-500">{t("analytics.recentVisitors")}</p>
                    </div>
                </div>
                <span className="flex h-3 w-3 relative">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
                </span>
            </div>

            <div className="relative space-y-6 pl-2 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                <div className="absolute left-[15px] top-2 bottom-4 w-[2px] bg-gradient-to-b from-zinc-200 via-zinc-200 to-transparent dark:from-zinc-800 dark:via-zinc-800" />

                {data.recentVisitors.map((visitor: any, i: number) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="relative flex items-center justify-between pl-8 group"
                    >
                        <div className="absolute left-[11px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-zinc-300 dark:border-zinc-900 dark:bg-zinc-600 group-first:bg-emerald-500 group-first:shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-colors" />

                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{visitor.location}</span>
                            <span className="text-xs text-zinc-400 font-mono">{visitor.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-lg bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-100 dark:border-zinc-700/50">
                            {visitor.device === 'desktop' ? <Monitor className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
                            <span className="capitalize">{visitor.device}</span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </BentoCard>
    );
}

