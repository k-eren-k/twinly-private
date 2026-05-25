import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { generateICalFile, ICalEvent } from "@/lib/ical-generator";

/**
 * Export appointments to iCal format
 * GET /api/appointments/export?from=2024-01-01&to=2024-12-31
 */
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const from = searchParams.get("from");
        const to = searchParams.get("to");

        // Build query
        const where: Record<string, unknown> = {
            OR: [
                { hostId: session.user.id },
                { visitorId: session.user.id },
            ],
            status: { in: ["confirmed", "pending"] },
        };

        if (from || to) {
            where.scheduledAt = {};
            if (from) (where.scheduledAt as Record<string, Date>).gte = new Date(from);
            if (to) (where.scheduledAt as Record<string, Date>).lte = new Date(to);
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                host: { select: { id: true, name: true, email: true } },
                visitor: { select: { id: true, name: true, email: true } },
            },
            orderBy: { scheduledAt: "asc" },
        });

        // Convert to iCal events
        const events: ICalEvent[] = appointments.map((apt: any) => {
            const isHost = apt.hostId === session.user.id;
            const otherParty = isHost
                ? apt.visitorName
                : apt.host.name || "Host";

            let description = `Meeting with ${otherParty}`;
            if (apt.purpose) description += `\n\nPurpose: ${apt.purpose}`;
            if (apt.meetingUrl) description += `\n\nMeeting Link: ${apt.meetingUrl}`;

            return {
                id: apt.id,
                title: `Meeting: ${otherParty}`,
                description,
                start: apt.scheduledAt,
                end: apt.endTime || new Date(apt.scheduledAt.getTime() + apt.duration * 60000),
                location: apt.location || apt.meetingUrl || undefined,
                organizer: {
                    name: apt.host.name || "Host",
                    email: apt.host.email,
                },
                attendee: apt.visitor
                    ? { name: apt.visitor.name || apt.visitorName, email: apt.visitorEmail }
                    : { name: apt.visitorName, email: apt.visitorEmail },
                url: apt.meetingUrl || undefined,
                status: apt.status === "confirmed" ? "CONFIRMED" : "TENTATIVE",
            };
        });

        const icalContent = generateICalFile(events, "Twinly Appointments");

        // Return as downloadable file
        return new NextResponse(icalContent, {
            headers: {
                "Content-Type": "text/calendar; charset=utf-8",
                "Content-Disposition": "attachment; filename=appointments.ics",
            },
        });
    } catch (error) {
        console.error("Export appointments error:", error);
        return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }
}

