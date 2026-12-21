import { getTicketViewer } from "@/lib/ticket-access";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET - List tickets
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const viewer = await getTicketViewer();
        if (!viewer.isAdmin && !viewer.userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const status = searchParams.get("status");

        const where: Record<string, unknown> = {};

        // Admin paneli ?isAdmin=true ister; diğer herkes yalnızca kendi taleplerini görür.
        if (!viewer.isAdmin || searchParams.get("isAdmin") !== "true") {
            if (!viewer.userId) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }
            where.userId = viewer.userId;
        }

        if (status && status !== "all") {
            where.status = status;
        }

        const tickets = await prisma.supportTicket.findMany({
            where,
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1
                },
                _count: {
                    select: { messages: true }
                }
            },
            orderBy: { updatedAt: "desc" }
        });

        return NextResponse.json({ tickets });
    } catch (error) {
        console.error("Error fetching tickets:", error);
        return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
    }
}

// POST - Create new ticket
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { subject, category, content, guestEmail, guestName } = body;
        const { userId } = await getTicketViewer(); // istemciden gelen userId yok sayılır

        if (!subject || !content) {
            return NextResponse.json({ error: "Subject and content are required" }, { status: 400 });
        }

        // Create ticket
        const ticket = await prisma.supportTicket.create({
            data: {
                subject,
                category: category || "general",
                userId: userId || null,
                guestEmail: !userId ? guestEmail : null,
                guestName: !userId ? guestName : null,
            }
        });

        // Create initial message
        await prisma.ticketMessage.create({
            data: {
                ticketId: ticket.id,
                senderId: userId || null,
                isAdmin: false,
                senderName: userId ? (await prisma.user.findUnique({ where: { id: userId } }))?.name || "User" : guestName || "Guest",
                content
            }
        });

        return NextResponse.json({ ticket }, { status: 201 });
    } catch (error) {
        console.error("Error creating ticket:", error);
        return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
    }
}

