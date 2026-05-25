"use client";

import { History, User, XCircle, CheckCircle2, CalendarOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";
import { motion, Variants } from "framer-motion";

interface HistoryTimelineProps {
    pastAppointments: any[];
}

export function HistoryTimeline({ pastAppointments }: HistoryTimelineProps) {
    const { t, language } = useLanguage();

    return (
        <BentoCard delay={0.6} className="bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <History className="w-4 h-4" /> {t("appointments.pastEvents")}
                </h3>
            </div>

            <div className="relative pl-3 space-y-8">
                {/* Timeline Line */}
                <div className="absolute left-[7px] top-2 bottom-4 w-[2px] bg-gradient-to-b from-zinc-200 via-zinc-200 to-transparent dark:from-zinc-800 dark:via-zinc-800 rounded-full" />

                {pastAppointments.length === 0 ? (
                    <div className="py-8 pl-6 text-center text-zinc-400 italic flex flex-col items-center gap-2">
                        <CalendarOff className="w-8 h-8 opacity-50" />
                        <p className="text-sm">{t("appointments.historyEmpty")}</p>
                    </div>
                ) : (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: { transition: { staggerChildren: 0.1 } }
                        } as Variants}
                    >
                        {pastAppointments.slice(0, 5).map((apt) => (
                            <motion.div
                                key={apt.id}
                                variants={{
                                    hidden: { opacity: 0, x: -10 },
                                    visible: { opacity: 1, x: 0 }
                                } as Variants}
                                className="relative pl-8 group mb-8 last:mb-0"
                            >
                                {/* Timeline Dot */}
                                <div className={cn(
                                    "absolute left-0 top-1.5 w-4 h-4 rounded-full border-[3px] border-white dark:border-zinc-950 z-10 transition-all duration-300 group-hover:scale-125 shadow-sm",
                                    apt.status === 'cancelled' ? "bg-red-400 group-hover:bg-red-500" : "bg-zinc-300 dark:bg-zinc-600 group-hover:bg-zinc-500 dark:group-hover:bg-zinc-400"
                                )} />

                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className={cn(
                                            "text-sm font-bold transition-colors flex items-center gap-2",
                                            apt.status === 'cancelled' ? "text-red-500/70 line-through decoration-red-500/30" : "text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white"
                                        )}>
                                            {apt.visitorName}
                                            {apt.status === 'cancelled' && <XCircle className="w-3 h-3 text-red-500" />}
                                            {apt.status === 'completed' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                                        </span>
                                        <span className="text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800">
                                            {new Date(apt.scheduledAt).toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-medium">
                                        <User className="w-3 h-3" />
                                        <span className="truncate max-w-[180px]">{apt.purpose || "Meeting"}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>

            {pastAppointments.length > 5 && (
                <Button variant="ghost" className="w-full mt-6 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl h-9 uppercase tracking-wide">
                    {t("appointments.viewFullHistory")}
                </Button>
            )}
        </BentoCard>
    );
}

