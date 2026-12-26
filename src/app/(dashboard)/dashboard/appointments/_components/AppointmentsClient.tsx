"use client";

import { AppointmentsHeader } from "./AppointmentsHeader";
import { AppointmentsStats } from "./AppointmentsStats";
import { PendingRequests } from "./PendingRequests";
import { UpcomingSchedule } from "./UpcomingSchedule";
import { CalendarSyncWidget } from "./CalendarSyncWidget";
import { HistoryTimeline } from "./HistoryTimeline";

interface AppointmentsClientProps {
    appointments: any[];
    googleCalendarConnected: boolean;
}

export function AppointmentsClient({ appointments, googleCalendarConnected }: AppointmentsClientProps) {
    const pendingAppointments = appointments.filter((a) => a.status === "pending");
    const confirmedAppointments = appointments.filter((a) => a.status === "confirmed");
    const pastAppointments = appointments.filter(
        (a) => a.status === "cancelled" || new Date(a.scheduledAt) < new Date()
    );

    return (
        <div className="min-h-screen pb-24 bg-zinc-50/50 dark:bg-background text-zinc-900 dark:text-zinc-100">
            {/* --- Background Effects --- */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-0 left-1/3 z-0 h-[600px] w-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
            <div className="fixed bottom-0 right-1/3 z-0 h-[600px] w-[600px] rounded-full bg-fuchsia-500/10 blur-[120px] pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8 space-y-10">
                <AppointmentsHeader />
                <AppointmentsStats
                    total={appointments.length}
                    pending={pendingAppointments.length}
                    confirmed={confirmedAppointments.length}
                    archived={pastAppointments.length}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 space-y-8">
                        <PendingRequests appointments={pendingAppointments} />
                        <UpcomingSchedule appointments={confirmedAppointments} />
                    </div>
                    <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
                        {!googleCalendarConnected && <CalendarSyncWidget />}
                        <HistoryTimeline pastAppointments={pastAppointments} />
                    </div>
                </div>
            </div>
        </div>
    );
}
