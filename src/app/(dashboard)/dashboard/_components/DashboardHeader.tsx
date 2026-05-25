import Link from "next/link";
import { Terminal, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { motion } from "framer-motion";

interface DashboardHeaderProps {
    session: any;
}

export function DashboardHeader({ session }: DashboardHeaderProps) {
    const { t } = useLanguage();
    const hour = new Date().getHours();
    const greeting = hour < 12 ? t("dashboard.greetingMorning") : hour < 18 ? t("dashboard.greetingAfternoon") : t("dashboard.greetingEvening");

    return (
        <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-4"
        >
            <div className="flex items-center gap-6">
                <div className="h-20 w-20 shrink-0 rounded-[28px] bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shadow-2xl shadow-zinc-200/50 dark:shadow-none relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Terminal className="w-10 h-10 text-zinc-900 dark:text-white relative z-10" strokeWidth={1.5} />
                </div>
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
                        {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-blue-600 dark:from-violet-400 dark:to-blue-400">{session?.user?.name?.split(" ")[0]}</span>
                    </h1>
                    <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase tracking-wider">{t("dashboard.systemOp")}</span>
                        </div>
                    </div>
                </div>
            </div>

            <Link href={`/${session?.user?.username}`} target="_blank" className="w-full lg:w-auto">
                <Button className="w-full lg:w-auto h-14 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black hover:scale-[1.02] active:scale-95 transition-all px-10 font-black text-sm shadow-2xl shadow-zinc-900/20 dark:shadow-white/10 border border-white/10 dark:border-black/5 group">
                    {t("public.common.viewPublicProfile")} 
                    <div className="ml-3 p-1.5 rounded-full bg-white/10 dark:bg-black/5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                        <ArrowUpRight className="w-4 h-4" />
                    </div>
                </Button>
            </Link>
        </motion.header>
    );
}

