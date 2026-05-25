import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET - Get single ticket with messages
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ ticketId: string }> }
) {
    try {
        const { ticketId } = await params;

        const ticket = await prisma.supportTicket.findUnique({
            where: { id: ticketId },
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                },
                messages: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        sender: {
                            select: { id: true, name: true }
                        }
                    }
                }
            }
        });

        if (!ticket) {
            return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        }

        return NextResponse.json({ ticket });
    } catch (error) {
        console.error("Error fetching ticket:", error);
        return NextResponse.json({ error: "Failed to fetch ticket" }, { status: 500 });
    }
}

// PATCH - Update ticket status
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ ticketId: string }> }
) {
    try {
        const { ticketId } = await params;
        const body = await request.json();
        const { status, priority } = body;

        const updateData: Record<string, unknown> = {};
        if (status) {
            updateData.status = status;
            if (status === "resolved") {
                updateData.resolvedAt = new Date();
            }
        }
        if (priority) updateData.priority = priority;

        const ticket = await prisma.supportTicket.update({
            where: { id: ticketId },
            data: updateData
        });

        return NextResponse.json({ ticket });
    } catch (error) {
        console.error("Error updating ticket:", error);
        return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
    }
}

// POST - Add message to ticket
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ ticketId: string }> }
) {
    try {
        const { ticketId } = await params;
        const body = await request.json();
        const { content, senderId, isAdmin, senderName } = body;

        if (!content) {
            return NextResponse.json({ error: "Content is required" }, { status: 400 });
        }

        const message = await prisma.ticketMessage.create({
            data: {
                ticketId,
                senderId: senderId || null,
                isAdmin: isAdmin || false,
                senderName: senderName || "User",
                content
            }
        });

        // Update ticket status to pending if admin replied
        if (isAdmin) {
            await prisma.supportTicket.update({
                where: { id: ticketId },
                data: { status: "pending" }
            });
        } else {
            // User replied, set back to open if it was pending
            await prisma.supportTicket.update({
                where: { id: ticketId },
                data: { status: "open" }
            });
        }

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error("Error adding message:", error);
        return NextResponse.json({ error: "Failed to add message" }, { status: 500 });
    }
}
