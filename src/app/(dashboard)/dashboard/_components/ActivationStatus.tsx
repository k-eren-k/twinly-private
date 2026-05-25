import Link from "next/link";
import { Sparkles, ArrowUpRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { motion } from "framer-motion";

interface ActivationStatusProps {
    knowledgeCount: number;
}

export function ActivationStatus({ knowledgeCount }: ActivationStatusProps) {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
        >
            {knowledgeCount === 0 ? (
                <div className="relative overflow-hidden rounded-[40px] bg-zinc-900 dark:bg-white text-white dark:text-black p-10 md:p-14 shadow-2xl shadow-zinc-900/20 dark:shadow-white/5">
                    {/* Abstract background shapes */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur-[120px] opacity-40 -translate-y-1/2 translate-x-1/4 pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                        <div className="max-w-lg">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 dark:bg-black/5 backdrop-blur-md border border-white/10 dark:border-black/5 text-xs font-bold uppercase tracking-wider mb-6">
                                <Sparkles className="w-3.5 h-3.5 text-yellow-300 dark:text-yellow-600" />
                                <span>{t("dashboard.activationMode")}</span>
                            </div>
                            <h3 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-4">
                                {t("dashboard.wakeUpTitle")}
                            </h3>
                            <p className="text-zinc-400 dark:text-zinc-600 text-lg leading-relaxed font-medium">
                                {t("dashboard.wakeUpDesc")}
                            </p>
                        </div>
                        <Link href="/dashboard/knowledge">
                            <Button size="lg" className="h-16 rounded-full px-10 bg-white text-black hover:bg-zinc-200 dark:bg-black dark:text-white dark:hover:bg-zinc-800 font-bold text-lg shadow-xl hover:scale-105 transition-transform">
                                {t("knowledge.addBlock")} <ArrowUpRight className="ml-2 w-6 h-6" />
                            </Button>
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="rounded-[40px] bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-100 dark:border-emerald-900/50 p-10 flex flex-col sm:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="h-24 w-24 rounded-[32px] bg-white dark:bg-emerald-950 border border-emerald-100 dark:border-emerald-800 flex items-center justify-center shadow-lg relative">
                            <span className="absolute top-0 right-0 -mt-2 -mr-2 flex h-4 w-4">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white dark:border-black"></span>
                            </span>
                            <Activity className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <h4 className="text-2xl font-black text-zinc-900 dark:text-white mb-1">{t("dashboard.systemOptimal")}</h4>
                            <p className="text-zinc-500 dark:text-zinc-400 font-medium text-lg">{t("dashboard.servicesRunning")}</p>
                        </div>
                    </div>
                    {/* Visual Equalizer */}
                    <div className="flex items-end gap-2 h-16 opacity-50">
                        {[40, 70, 45, 90, 60, 80, 50, 75, 45, 60].map((h, i) => (
                            <div
                                key={i}
                                className="w-2.5 rounded-t-full bg-emerald-400 dark:bg-emerald-500 animate-pulse"
                                style={{ height: `${h}%`, animationDelay: `${i * 0.1}s` }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
}

