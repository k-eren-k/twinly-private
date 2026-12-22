"use client";

import Link from "next/link";
import { Calendar, Clock, Video, ArrowRight } from "lucide-react";

import { useLanguage } from "@/components/LanguageProvider";

interface Appointment {
    id: string;
    visitorName: string;
    purpose: string;
    scheduledAt: Date;
    status: string;
}

interface CalendarWidgetProps {
    appointments: Appointment[];
}

export function CalendarWidget({ appointments }: CalendarWidgetProps) {
    const { t, language } = useLanguage();

    const upcoming = appointments
        .filter(a => new Date(a.scheduledAt) > new Date() && a.status !== "cancelled")
        .slice(0, 3);

    const formatDate = (date: Date) => {
        const d = new Date(date);
        return {
            day: d.getDate(),
            month: d.toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", { month: "short" }),
            time: d.toLocaleTimeString(language === "tr" ? "tr-TR" : "en-US", { hour: "2-digit", minute: "2-digit" })
        };
    };

    return (
        <div className="rounded-[28px] bg-gradient-to-br from-purple-500 to-indigo-600 p-6 text-[#0B0B0C]">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">{t("calendarWidget.upcoming")}</h3>
                <Calendar className="w-5 h-5 opacity-80" />
            </div>

            {upcoming.length === 0 ? (
                <div className="text-center py-6">
                    <p className="text-white/80 text-sm mb-4">{t("calendarWidget.noUpcoming")}</p>
                    <Link
                        href="/dashboard/appointments"
                        className="inline-flex items-center gap-2 text-sm font-medium bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full transition-colors"
                    >
                        {t("calendarWidget.viewSchedule")} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {upcoming.map((apt) => {
                        const { day, month, time } = formatDate(apt.scheduledAt);
                        return (
                            <div
                                key={apt.id}
                                className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                            >
                                <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-white/20">
                                    <span className="text-lg font-bold leading-none">{day}</span>
                                    <span className="text-[10px] uppercase opacity-80">{month}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{apt.visitorName}</p>
                                    <div className="flex items-center gap-2 text-xs text-white/70">
                                        <Clock className="w-3 h-3" />
                                        <span>{time}</span>
                                    </div>
                                </div>
                                <Video className="w-4 h-4 opacity-60" />
                            </div>
                        );
                    })}

                    <Link
                        href="/dashboard/appointments"
                        className="flex items-center justify-center gap-2 text-sm font-medium text-white/80 hover:text-white pt-2"
                    >
                        {t("calendarWidget.viewAll")} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}
        </div>
    );
}

