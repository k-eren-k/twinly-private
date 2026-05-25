"use client";

import { CalendarDays, Clock, MoreHorizontal, Calendar, Video, MapPin, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface UpcomingScheduleProps {
    appointments: any[];
}

export function UpcomingSchedule({ appointments }: UpcomingScheduleProps) {
    const { t, language } = useLanguage();

    const getIconForType = (type: string | undefined | null) => {
        if (!type) return <Video className="w-3.5 h-3.5" />;
        const t = type.toLowerCase();
        if (t.includes('phone') || t.includes('call')) return <Phone className="w-3.5 h-3.5" />;
        if (t.includes('person') || t.includes('office')) return <MapPin className="w-3.5 h-3.5" />;
        return <Video className="w-3.5 h-3.5" />; // Default to video
    };

    return (
        <BentoCard delay={0.4} className="relative overflow-hidden bg-white/40 dark:bg-zinc-900/40">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                            {t("appointments.upcomingSchedule")}
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                            {appointments.length > 0
                                ? `${appointments.length} confirmed bookings`
                                : "No upcoming events"}
                        </p>
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {appointments.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[32px] bg-zinc-50/50 dark:bg-zinc-900/20"
                    >
                        <Calendar className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
                        <p className="text-zinc-500 font-medium text-lg">{t("appointments.noUpcomingMessage")}</p>
                        <p className="text-zinc-400 text-sm mt-1">Your schedule is clear for now.</p>
                    </motion.div>
                ) : (
                    <motion.div
                        className="space-y-4"
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: { transition: { staggerChildren: 0.08 } }
                        } as Variants}
                    >
                        {appointments.map((appointment) => {
                            const date = new Date(appointment.scheduledAt);
                            const isToday = new Date().toDateString() === date.toDateString();

                            return (
                                <motion.div
                                    key={appointment.id}
                                    variants={{
                                        hidden: { opacity: 0, x: -10 },
                                        visible: { opacity: 1, x: 0 }
                                    } as Variants}
                                    className="group flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-[24px] bg-white dark:bg-[#121212] border border-zinc-200/60 dark:border-zinc-800 hover:border-emerald-500/30 hover:shadow-lg dark:hover:shadow-emerald-900/10 transition-all duration-300"
                                >
                                    {/* Date Box */}
                                    <div className={cn(
                                        "flex sm:flex-col items-center justify-center sm:w-20 h-16 sm:h-20 rounded-[20px] border transition-all gap-2 sm:gap-0 px-4 sm:px-0 shrink-0",
                                        isToday
                                            ? "bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20"
                                            : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 group-hover:border-emerald-200 dark:group-hover:border-emerald-800"
                                    )}>
                                        <span className={cn(
                                            "text-xs font-bold uppercase tracking-wider",
                                            isToday ? "text-emerald-100" : "text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                                        )}>
                                            {date.toLocaleString(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' })}
                                        </span>
                                        <span className={cn(
                                            "text-2xl font-black",
                                            !isToday && "group-hover:text-emerald-700 dark:group-hover:text-emerald-300"
                                        )}>
                                            {date.getDate()}
                                        </span>
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex justify-between items-start gap-4">
                                            <h4 className="font-bold text-lg text-zinc-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                {appointment.visitorName}
                                            </h4>
                                            {isToday && (
                                                <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-sm animate-pulse">
                                                    Today
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
                                            <span className="flex items-center gap-1.5 font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700">
                                                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                                {date.toLocaleTimeString(language === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                                            </span>

                                            <span className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
                                                {getIconForType(appointment.meetingType)}
                                                {appointment.meetingType || "Video Call"}
                                            </span>
                                        </div>

                                        {appointment.purpose && (
                                            <p className="text-sm text-zinc-500 truncate max-w-[300px] border-l-2 border-zinc-200 dark:border-zinc-700 pl-2 italic">
                                                "{appointment.purpose}"
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-end sm:block">
                                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all opacity-0 group-hover:opacity-100">
                                            <MoreHorizontal className="w-5 h-5" />
                                        </Button>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </BentoCard>
    );
}

