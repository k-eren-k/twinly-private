"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ============================================================
// AVAILABILITY SLOTS - Weekly Schedule
// ============================================================

const availabilitySlotSchema = z.object({
    dayOfWeek: z.number().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    isActive: z.boolean().default(true),
});

export async function getAvailabilitySlots() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized", data: [] };
    }

    try {
        const slots = await prisma.availabilitySlot.findMany({
            where: { userId: session.user.id },
            orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        });

        return { success: true, data: slots };
    } catch (error) {
        console.error("Get availability error:", error);
        return { success: false, error: "Failed to get availability", data: [] };
    }
}

export async function saveAvailabilitySlots(
    slots: z.infer<typeof availabilitySlotSchema>[]
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.$transaction([
            // Delete existing slots
            prisma.availabilitySlot.deleteMany({
                where: { userId: session.user.id },
            }),
            // Create new slots
            ...(slots.length > 0 ? [
                prisma.availabilitySlot.createMany({
                    data: slots.map(({ dayOfWeek, startTime, endTime, isActive }) => ({
                        userId: session.user.id,
                        dayOfWeek,
                        startTime,
                        endTime,
                        isActive,
                    })),
                })
            ] : []),
        ]);

        revalidatePath("/dashboard/availability");
        revalidatePath("/dashboard/profile");
        return { success: true };
    } catch (error) {
        console.error("Save availability error:", error);
        return { success: false, error: "Failed to save availability" };
    }
}

// ============================================================
// BLOCKED DATES - Holidays, Vacations
// ============================================================

const blockedDateSchema = z.object({
    date: z.string(),
    allDay: z.boolean().default(true),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    reason: z.string().optional(),
});

export async function getBlockedDates() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized", data: [] };
    }

    try {
        const blockedDates = await prisma.blockedDate.findMany({
            where: { userId: session.user.id },
            orderBy: { date: "asc" },
        });

        return { success: true, data: blockedDates };
    } catch (error) {
        console.error("Get blocked dates error:", error);
        return { success: false, error: "Failed to get blocked dates", data: [] };
    }
}

export async function addBlockedDate(data: z.infer<typeof blockedDateSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = blockedDateSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: (parsed.error as any).errors[0].message };
    }

    try {
        await prisma.blockedDate.create({
            data: {
                userId: session.user.id,
                date: new Date(parsed.data.date),
                allDay: parsed.data.allDay,
                startTime: parsed.data.startTime,
                endTime: parsed.data.endTime,
                reason: parsed.data.reason,
            },
        });

        revalidatePath("/dashboard/availability");
        return { success: true };
    } catch (error) {
        console.error("Add blocked date error:", error);
        return { success: false, error: "Failed to add blocked date" };
    }
}

export async function removeBlockedDate(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.blockedDate.delete({
            where: { id, userId: session.user.id },
        });

        revalidatePath("/dashboard/availability");
        return { success: true };
    } catch (error) {
        console.error("Remove blocked date error:", error);
        return { success: false, error: "Failed to remove blocked date" };
    }
}

// ============================================================
// APPOINTMENT TYPES
// ============================================================

const appointmentTypeSchema = z.object({
    name: z.string().min(1).max(100),
    duration: z.number().min(5).max(480),
    description: z.string().optional(),
    color: z.string().optional(),
    price: z.number().optional(),
    bufferBefore: z.number().min(0).max(60).default(0),
    bufferAfter: z.number().min(0).max(60).default(5),
    isActive: z.boolean().default(true),
});

export async function getAppointmentTypes() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized", data: [] };
    }

    try {
        const types = await prisma.appointmentType.findMany({
            where: { userId: session.user.id },
            orderBy: { createdAt: "asc" },
        });

        return { success: true, data: types };
    } catch (error) {
        console.error("Get appointment types error:", error);
        return { success: false, error: "Failed to get types", data: [] };
    }
}

export async function getPublicAppointmentTypes(username: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { username },
            select: { id: true }
        });

        if (!user) {
            return { success: false, error: "User not found", data: [] };
        }

        const types = await prisma.appointmentType.findMany({
            where: { userId: user.id, isActive: true },
            orderBy: { duration: "asc" },
        });

        return { success: true, data: types };
    } catch (error) {
        console.error("Get public appointment types error:", error);
        return { success: false, error: "Failed to get types", data: [] };
    }
}

export async function createAppointmentType(
    data: z.infer<typeof appointmentTypeSchema>
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = appointmentTypeSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: (parsed.error as any).errors[0].message };
    }

    try {
        const type = await prisma.appointmentType.create({
            data: {
                userId: session.user.id,
                ...parsed.data,
            },
        });

        revalidatePath("/dashboard/availability");
        return { success: true, data: type };
    } catch (error) {
        console.error("Create appointment type error:", error);
        return { success: false, error: "Failed to create type" };
    }
}

export async function updateAppointmentType(
    id: string,
    data: Partial<z.infer<typeof appointmentTypeSchema>>
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.appointmentType.update({
            where: { id, userId: session.user.id },
            data,
        });

        revalidatePath("/dashboard/availability");
        return { success: true };
    } catch (error) {
        console.error("Update appointment type error:", error);
        return { success: false, error: "Failed to update type" };
    }
}

export async function deleteAppointmentType(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.appointmentType.delete({
            where: { id, userId: session.user.id },
        });

        revalidatePath("/dashboard/availability");
        return { success: true };
    } catch (error) {
        console.error("Delete appointment type error:", error);
        return { success: false, error: "Failed to delete type" };
    }
}

// ============================================================
// AVAILABILITY CHECK - For Booking
// ============================================================

export async function getAvailableSlots(
    hostUsername: string,
    date: string, // YYYY-MM-DD format
    typeId?: string
) {
    try {
        // Get host
        const host = await prisma.user.findUnique({
            where: { username: hostUsername },
            include: {
                availabilitySlots: { where: { isActive: true } },
                blockedDates: true,
            },
        });

        if (!host) {
            return { success: false, error: "Host not found", slots: [] };
        }

        // Fix: Parse date components manually to avoid UTC conversion issues
        const [year, month, day] = date.split("-").map(Number);
        const requestedDate = new Date(year, month - 1, day);
        const dayOfWeek = requestedDate.getDay();

        // Check if date is blocked
        const isBlocked = host.blockedDates.some((bd: any) => {
            const blockedDate = new Date(bd.date);
            return (
                blockedDate.toDateString() === requestedDate.toDateString() &&
                bd.allDay
            );
        });

        if (isBlocked) {
            return { success: true, slots: [], message: "This date is unavailable" };
        }

        // Get availability for this day
        const daySlots = host.availabilitySlots.filter(
            (slot: any) => slot.dayOfWeek === dayOfWeek
        );

        if (daySlots.length === 0) {
            return { success: true, slots: [], message: "No availability on this day" };
        }

        // Get appointment type duration
        let duration = 30; // default
        if (typeId) {
            const type = await prisma.appointmentType.findUnique({
                where: { id: typeId },
            });
            if (type) duration = type.duration;
        }

        // Get existing appointments for this day
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const existingAppointments = await prisma.appointment.findMany({
            where: {
                hostId: host.id,
                scheduledAt: { gte: startOfDay, lte: endOfDay },
                status: { in: ["pending", "confirmed"] },
            },
        });

        // Generate available time slots
        const availableSlots: string[] = [];

        for (const slot of daySlots) {
            const [startHour, startMin] = slot.startTime.split(":").map(Number);
            const [endHour, endMin] = slot.endTime.split(":").map(Number);

            let currentTime = startHour * 60 + startMin;
            const slotEndTime = endHour * 60 + endMin;

            while (currentTime + duration <= slotEndTime) {
                const hours = Math.floor(currentTime / 60);
                const mins = currentTime % 60;
                const timeStr = `${hours.toString().padStart(2, "0")}:${mins
                    .toString()
                    .padStart(2, "0")}`;

                // Check if this slot conflicts with existing appointments
                const slotStart = new Date(date);
                slotStart.setHours(hours, mins, 0, 0);
                const slotEnd = new Date(slotStart.getTime() + duration * 60000);

                const hasConflict = existingAppointments.some((apt: any) => {
                    const aptStart = new Date(apt.scheduledAt);
                    const aptEnd = apt.endTime
                        ? new Date(apt.endTime)
                        : new Date(aptStart.getTime() + (apt.duration || 30) * 60000);

                    return slotStart < aptEnd && slotEnd > aptStart;
                });

                if (!hasConflict) {
                    availableSlots.push(timeStr);
                }

                // Dynamic interval: if duration is small (< 30), offer slots every 15 mins. 
                // Otherwise every 30 mins to reduce clutter.
                const interval = duration < 30 ? 15 : 30;
                currentTime += interval;
            }
        }

        return { success: true, slots: availableSlots };
    } catch (error) {
        console.error("Get available slots error:", error);
        return { success: false, error: "Failed to get available slots", slots: [] };
    }
}

