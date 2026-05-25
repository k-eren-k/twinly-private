import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { AppointmentsClient } from "./_components/AppointmentsClient";

export const metadata: Metadata = {
    title: "Appointments | Zenith",
    description: "Manage your upcoming appointments and schedule.",
};

async function getAppointments(userId: string) {
    return prisma.appointment.findMany({
        where: { hostId: userId },
        orderBy: { scheduledAt: "asc" },
    });
}

export default async function AppointmentsPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const [appointments, profile] = await Promise.all([
        prisma.appointment.findMany({
            where: { hostId: session.user.id },
            orderBy: { scheduledAt: "asc" },
        }),
        prisma.profile.findUnique({
            where: { userId: session.user.id },
            select: { googleCalendarConnected: true }
        })
    ]);

    return (
        <AppointmentsClient
            appointments={appointments}
            googleCalendarConnected={profile?.googleCalendarConnected ?? false}
        />
    );
}
