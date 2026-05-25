import { Activity } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function StatsWidget({ total, connected }: { total: number, connected: number }) {
    const { t } = useLanguage();

    return (
        <BentoCard
            delay={0.4}
            className="bg-gradient-to-br from-zinc-900 to-zinc-800 text-white dark:from-zinc-900 dark:to-black dark:text-white dark:border-zinc-800"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    {t("integrations.systemStatus")}
                </h3>
                <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm dark:bg-white/5">
                    <span className="block text-3xl font-black">{total}</span>
                    <span className="text-xs opacity-60">{t("integrations.totalServices")}</span>
                </div>
                <div className="rounded-2xl bg-emerald-500/20 p-4 backdrop-blur-sm border border-emerald-500/20">
                    <span className="block text-3xl font-black text-emerald-400">{connected}</span>
                    <span className="text-xs opacity-60 text-emerald-200">{t("integrations.active")}</span>
                </div>
            </div>
        </BentoCard>
    );
}

