"use client";

import { AlertCircle, Check, Mail, CalendarClock, MoreHorizontal, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppointmentActions } from "@/components/dashboard/appointments/AppointmentActions";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";
import { motion, AnimatePresence, Variants } from "framer-motion";

interface PendingRequestsProps {
    appointments: any[];
}

export function PendingRequests({ appointments }: PendingRequestsProps) {
    const { t, language } = useLanguage();

    function formatDate(date: Date) {
        return new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-US", {
            month: "short", day: "numeric", hour: "numeric", minute: "numeric"
        }).format(new Date(date));
    }

    return (
        <BentoCard delay={0.3} className={cn(
            "relative overflow-hidden transition-all duration-500",
            appointments.length > 0
                ? "border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-50/50 to-white/50 dark:from-amber-950/20 dark:to-zinc-900/50"
                : "bg-white/40 dark:bg-zinc-900/40"
        )}>
            {/* Background decorative elements */}
            {appointments.length > 0 && (
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
            )}

            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className={cn(
                        "p-3 rounded-2xl transition-colors",
                        appointments.length > 0
                            ? "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
                            : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                    )}>
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                            {t("appointments.actionRequired")}
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                            {appointments.length > 0
                                ? `${appointments.length} waiting for approval`
                                : "No pending requests"
                            }
                        </p>
                    </div>
                </div>

                {appointments.length > 0 && (
                    <span className="flex h-8 min-w-[2rem] px-2 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white shadow-lg shadow-amber-500/30 ring-4 ring-amber-500/10">
                        {appointments.length}
                    </span>
                )}
            </div>

            <AnimatePresence mode="wait">
                {appointments.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.4 }}
                        className="py-12 flex flex-col items-center justify-center text-center"
                    >
                        <div className="h-24 w-24 bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/20 dark:to-emerald-900/5 rounded-full flex items-center justify-center mb-6 shadow-sm ring-8 ring-emerald-50/50 dark:ring-emerald-900/10">
                            <Check className="w-10 h-10 text-emerald-500" />
                        </div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">{t("appointments.allCaughtUp")}</h3>
                        <p className="text-zinc-500 max-w-xs mx-auto leading-relaxed">{t("appointments.noPendingMessage")}</p>
                    </motion.div>
                ) : (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: { transition: { staggerChildren: 0.1 } }
                        } as Variants}
                        className="space-y-4"
                    >
                        {appointments.map((appointment) => (
                            <motion.div
                                key={appointment.id}
                                variants={{
                                    hidden: { opacity: 0, y: 20 },
                                    visible: { opacity: 1, y: 0 }
                                } as Variants}
                                className="group relative rounded-[20px] bg-white dark:bg-zinc-900/80 p-5 border border-zinc-200/60 dark:border-zinc-800 transition-all hover:shadow-xl hover:shadow-amber-500/5 hover:border-amber-200 dark:hover:border-amber-800/50 hover:-translate-y-0.5"
                            >
                                <div className="flex flex-col md:flex-row gap-5 items-start md:items-center">
                                    {/* User Info */}
                                    <div className="flex gap-4 flex-1 items-center w-full">
                                        <div className="relative">
                                            <Avatar className="h-14 w-14 border-2 border-white dark:border-zinc-800 shadow-md ring-2 ring-zinc-100 dark:ring-zinc-800">
                                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${appointment.visitorName}`} />
                                                <AvatarFallback className="bg-gradient-to-br from-amber-100 to-orange-100 text-amber-700 font-bold">{appointment.visitorName.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-500 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center">
                                                <ClockIcon className="w-3 h-3 text-white" />
                                            </div>
                                        </div>

                                        <div className="space-y-1 min-w-0 flex-1">
                                            <div className="flex justify-between items-start md:items-center w-full">
                                                <h3 className="font-bold text-zinc-900 dark:text-white truncate pr-2">{appointment.visitorName}</h3>
                                                <span className="md:hidden text-xs font-medium text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-full whitespace-nowrap">
                                                    {formatDate(appointment.scheduledAt).split(' ').slice(0, 2).join(' ')}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 text-sm text-zinc-500 flex-wrap">
                                                <span className="flex items-center gap-1.5 min-w-0">
                                                    <Mail className="w-3.5 h-3.5 opacity-70 shrink-0" />
                                                    <span className="truncate">{appointment.visitorEmail}</span>
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 pt-1">
                                                <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-800/30">
                                                    <CalendarClock className="w-3.5 h-3.5" />
                                                    {formatDate(appointment.scheduledAt)}
                                                </div>
                                                <span className="text-xs text-zinc-400 font-medium px-2">•</span>
                                                <span className="text-xs text-zinc-500 font-medium truncate max-w-[150px]">
                                                    {appointment.purpose || "No topic specified"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-end w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-zinc-100 dark:border-zinc-800/50 mt-2 md:mt-0">
                                        <AppointmentActions appointmentId={appointment.id} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </BentoCard>
    );
}

function ClockIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    )
}

