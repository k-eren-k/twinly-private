"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
    sendAppointmentRequestEmail,
    sendAppointmentConfirmationEmail,
    sendAppointmentCancellationEmail,
} from "@/lib/email/appointment-emails";
import { generateSingleAppointmentICal } from "@/lib/ical-generator";

// ============================================================
// UPDATE APPOINTMENT STATUS (with email notifications)
// ============================================================

export async function updateAppointmentStatus(
    appointmentId: string,
    status: "confirmed" | "cancelled" | "completed"
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const appointment = await prisma.appointment.findFirst({
            where: { id: appointmentId, hostId: session.user.id },
            include: { host: true },
        });

        if (!appointment) {
            return { success: false, error: "Appointment not found" };
        }

        await prisma.appointment.update({
            where: { id: appointmentId },
            data: { status },
        });

        // Send email notifications
        const emailData = {
            visitorName: appointment.visitorName,
            visitorEmail: appointment.visitorEmail,
            hostName: appointment.host.name || "Host",
            hostEmail: appointment.host.email,
            scheduledAt: appointment.scheduledAt,
            duration: appointment.duration,
            purpose: appointment.purpose || undefined,
            meetingType: appointment.meetingType,
            meetingUrl: appointment.meetingUrl || undefined,
            status,
        };

        if (status === "confirmed") {
            await sendAppointmentConfirmationEmail(emailData);
        } else if (status === "cancelled") {
            await sendAppointmentCancellationEmail(emailData);
        }

        revalidatePath("/dashboard/appointments");
        return { success: true };
    } catch (error) {
        console.error("Appointment update error:", error);
        return { success: false, error: "Failed to update appointment" };
    }
}

// ============================================================
// BOOK APPOINTMENT (with conflict detection & email)
// ============================================================

const bookAppointmentSchema = z.object({
    hostUsername: z.string(),
    visitorName: z.string().min(2),
    visitorEmail: z.string().email(),
    purpose: z.string().max(500).optional(),
    scheduledAt: z.string(),
    duration: z.number().min(15).max(480).optional(),
    meetingType: z.enum(["video", "phone", "in-person"]).optional(),
    typeId: z.string().optional(),
});

export async function bookAppointment(data: z.infer<typeof bookAppointmentSchema>) {
    const parsed = bookAppointmentSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    try {
        const host = await prisma.user.findUnique({
            where: { username: parsed.data.hostUsername },
            include: {
                blockedDates: true,
                availabilitySlots: { where: { isActive: true } },
            },
        });

        if (!host) {
            return { success: false, error: "Host not found" };
        }

        const scheduledAt = new Date(parsed.data.scheduledAt);
        const dayOfWeek = scheduledAt.getDay();

        // 1. Check if date is blocked
        const isBlocked = host.blockedDates.some((bd: any) => {
            const blockedDate = new Date(bd.date);
            return (
                blockedDate.toDateString() === scheduledAt.toDateString() &&
                bd.allDay
            );
        });

        if (isBlocked) {
            return { success: false, error: "This date is not available" };
        }

        // 2. Check if time is within availability
        const daySlots = host.availabilitySlots.filter(
            (slot: any) => slot.dayOfWeek === dayOfWeek
        );

        if (daySlots.length === 0) {
            return { success: false, error: "No availability on this day" };
        }

        const requestedTime = scheduledAt.getHours() * 60 + scheduledAt.getMinutes();
        const isWithinAvailability = daySlots.some((slot: any) => {
            const [startH, startM] = slot.startTime.split(":").map(Number);
            const [endH, endM] = slot.endTime.split(":").map(Number);
            const slotStart = startH * 60 + startM;
            const slotEnd = endH * 60 + endM;
            return requestedTime >= slotStart && requestedTime < slotEnd;
        });

        if (!isWithinAvailability) {
            return { success: false, error: "Selected time is outside availability hours" };
        }

        // 3. Get duration from appointment type or use default
        let duration = parsed.data.duration || 30;
        if (parsed.data.typeId) {
            const type = await prisma.appointmentType.findUnique({
                where: { id: parsed.data.typeId },
            });
            if (type) {
                duration = type.duration;
            }
        }

        const endTime = new Date(scheduledAt.getTime() + duration * 60000);

        // 4. Check for conflicts with existing appointments
        const conflictingAppointment = await prisma.appointment.findFirst({
            where: {
                hostId: host.id,
                status: { in: ["pending", "confirmed"] },
                OR: [
                    {
                        // New appointment starts during existing
                        scheduledAt: { lte: scheduledAt },
                        endTime: { gt: scheduledAt },
                    },
                    {
                        // New appointment ends during existing
                        scheduledAt: { lt: endTime },
                        endTime: { gte: endTime },
                    },
                    {
                        // New appointment completely contains existing
                        scheduledAt: { gte: scheduledAt },
                        endTime: { lte: endTime },
                    },
                ],
            },
        });

        if (conflictingAppointment) {
            return { success: false, error: "This time slot is already booked" };
        }

        // 5. Create the appointment
        const session = await auth();

        const appointment = await prisma.appointment.create({
            data: {
                hostId: host.id,
                visitorId: session?.user?.id || null,
                visitorName: parsed.data.visitorName,
                visitorEmail: parsed.data.visitorEmail,
                purpose: parsed.data.purpose || null,
                scheduledAt,
                endTime,
                duration,
                meetingType: parsed.data.meetingType || "video",
                typeId: parsed.data.typeId || null,
                status: "pending",
            },
        });

        // 6. Send email notification to host
        await sendAppointmentRequestEmail({
            visitorName: parsed.data.visitorName,
            visitorEmail: parsed.data.visitorEmail,
            hostName: host.name || "Host",
            hostEmail: host.email,
            scheduledAt,
            duration,
            purpose: parsed.data.purpose,
            meetingType: parsed.data.meetingType,
        });

        return { success: true, appointmentId: appointment.id };
    } catch (error) {
        console.error("Booking error:", error);
        return { success: false, error: "Failed to book appointment" };
    }
}

// ============================================================
// GET APPOINTMENTS
// ============================================================

export async function getHostAppointments(filter?: {
    status?: string;
    from?: Date;
    to?: Date;
}) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized", data: [] };
    }

    try {
        const where: Record<string, unknown> = { hostId: session.user.id };

        if (filter?.status) {
            where.status = filter.status;
        }

        if (filter?.from || filter?.to) {
            where.scheduledAt = {};
            if (filter.from) {
                (where.scheduledAt as Record<string, Date>).gte = filter.from;
            }
            if (filter.to) {
                (where.scheduledAt as Record<string, Date>).lte = filter.to;
            }
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                type: true,
                visitor: { select: { id: true, name: true, email: true } },
            },
            orderBy: { scheduledAt: "asc" },
        });

        return { success: true, data: appointments };
    } catch (error) {
        console.error("Get appointments error:", error);
        return { success: false, error: "Failed to get appointments", data: [] };
    }
}

// ============================================================
// EXPORT TO ICAL
// ============================================================

export async function exportAppointmentToICal(appointmentId: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const appointment = await prisma.appointment.findFirst({
            where: {
                id: appointmentId,
                OR: [
                    { hostId: session.user.id },
                    { visitorId: session.user.id },
                ],
            },
            include: { host: true },
        });

        if (!appointment) {
            return { success: false, error: "Appointment not found" };
        }

        const icalContent = generateSingleAppointmentICal({
            id: appointment.id,
            visitorName: appointment.visitorName,
            visitorEmail: appointment.visitorEmail,
            hostName: appointment.host.name || "Host",
            hostEmail: appointment.host.email,
            purpose: appointment.purpose || undefined,
            scheduledAt: appointment.scheduledAt,
            duration: appointment.duration,
            meetingType: appointment.meetingType,
            meetingUrl: appointment.meetingUrl || undefined,
            location: appointment.location || undefined,
            status: appointment.status,
        });

        return { success: true, icalContent };
    } catch (error) {
        console.error("Export iCal error:", error);
        return { success: false, error: "Failed to export appointment" };
    }
}

// ============================================================
// RESCHEDULE APPOINTMENT
// ============================================================

export async function rescheduleAppointment(
    appointmentId: string,
    newScheduledAt: string
) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const appointment = await prisma.appointment.findFirst({
            where: { id: appointmentId, hostId: session.user.id },
        });

        if (!appointment) {
            return { success: false, error: "Appointment not found" };
        }

        const scheduledAt = new Date(newScheduledAt);
        const endTime = new Date(scheduledAt.getTime() + appointment.duration * 60000);

        // Check for conflicts
        const conflict = await prisma.appointment.findFirst({
            where: {
                hostId: session.user.id,
                id: { not: appointmentId },
                status: { in: ["pending", "confirmed"] },
                OR: [
                    { scheduledAt: { lte: scheduledAt }, endTime: { gt: scheduledAt } },
                    { scheduledAt: { lt: endTime }, endTime: { gte: endTime } },
                ],
            },
        });

        if (conflict) {
            return { success: false, error: "New time conflicts with existing appointment" };
        }

        await prisma.appointment.update({
            where: { id: appointmentId },
            data: { scheduledAt, endTime },
        });

        revalidatePath("/dashboard/appointments");
        return { success: true };
    } catch (error) {
        console.error("Reschedule error:", error);
        return { success: false, error: "Failed to reschedule appointment" };
    }
}

