import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import prisma from "@/lib/db";
import { AvailabilityClient } from "./_components/AvailabilityClient";

export const metadata: Metadata = {
    title: "Availability | Zenith",
    description: "Manage your availability slots and blocked dates.",
};

export default async function AvailabilityPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    // Get existing data
    const [availabilitySlots, blockedDates, appointmentTypes] = await Promise.all([
        prisma.availabilitySlot.findMany({
            where: { userId: session.user.id },
            orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        }),
        prisma.blockedDate.findMany({
            where: { userId: session.user.id },
            orderBy: { date: "asc" },
        }),
        prisma.appointmentType.findMany({
            where: { userId: session.user.id },
            orderBy: { createdAt: "asc" },
        }),
    ]);

    return (
        <AvailabilityClient
            initialSlots={availabilitySlots}
            initialBlockedDates={blockedDates}
            initialTypes={appointmentTypes}
        />
    );
}

