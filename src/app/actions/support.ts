"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Create a new support ticket
export async function createTicket(category: string, subject: string, message: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        const ticket = await prisma.supportTicket.create({
            data: {
                category,
                subject,
                userId: session.user.id,
                status: "open",
                messages: {
                    create: {
                        content: message,
                        senderId: session.user.id,
                        senderName: session.user.name || "User",
                        isAdmin: false
                    }
                }
            }
        });

        revalidatePath("/support");
        return { success: true, data: ticket };
    } catch (error) {
        console.error("Error creating ticket:", error);
        return { success: false, error: "Failed to create ticket" };
    }
}

// Get current user's tickets
export async function getMyTickets() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        const tickets = await prisma.supportTicket.findMany({
            where: { userId: session.user.id },
            include: {
                messages: {
                    take: 1,
                    orderBy: { createdAt: "asc" }
                },
                _count: {
                    select: { messages: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return { success: true, data: tickets };
    } catch (error) {
        console.error("Error fetching tickets:", error);
        return { success: false, error: "Failed to fetch tickets" };
    }
}

// Get a specific ticket with replies
export async function getTicketById(ticketId: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        const ticket = await prisma.supportTicket.findFirst({
            where: {
                id: ticketId,
                userId: session.user.id
            },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" }
                }
            }
        });

        if (!ticket) {
            return { success: false, error: "Ticket not found" };
        }

        return { success: true, data: ticket };
    } catch (error) {
        console.error("Error fetching ticket:", error);
        return { success: false, error: "Failed to fetch ticket" };
    }
}

// Add a reply to a ticket
export async function addTicketReply(ticketId: string, message: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        // Verify ticket belongs to user
        const ticket = await prisma.supportTicket.findFirst({
            where: {
                id: ticketId,
                userId: session.user.id
            }
        });

        if (!ticket) {
            return { success: false, error: "Ticket not found" };
        }

        const reply = await prisma.ticketMessage.create({
            data: {
                ticketId,
                content: message,
                senderId: session.user.id,
                senderName: session.user.name || "User",
                isAdmin: false
            }
        });

        // Update ticket status to PENDING (awaiting staff response)
        await prisma.supportTicket.update({
            where: { id: ticketId },
            data: { status: "pending" }
        });

        revalidatePath(`/support/${ticketId}`);
        return { success: true, data: reply };
    } catch (error) {
        console.error("Error adding reply:", error);
        return { success: false, error: "Failed to add reply" };
    }
}

// Admin: Get all tickets
export async function getAllTickets() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        // Check if user is admin
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        });

        if (!user?.isAdmin) {
            return { success: false, error: "Admin access required" };
        }

        const tickets = await prisma.supportTicket.findMany({
            include: {
                user: {
                    select: { name: true, email: true }
                },
                messages: {
                    take: 1,
                    orderBy: { createdAt: "asc" }
                },
                _count: {
                    select: { messages: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return { success: true, data: tickets };
    } catch (error) {
        console.error("Error fetching all tickets:", error);
        return { success: false, error: "Failed to fetch tickets" };
    }
}

// Admin: Update ticket status
export async function updateTicketStatus(ticketId: string, status: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        // Check if user is admin
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        });

        if (!user?.isAdmin) {
            return { success: false, error: "Admin access required" };
        }

        const ticket = await prisma.supportTicket.update({
            where: { id: ticketId },
            data: { status }
        });

        revalidatePath("/admin/support");
        return { success: true, data: ticket };
    } catch (error) {
        console.error("Error updating ticket status:", error);
        return { success: false, error: "Failed to update ticket" };
    }
}

// Admin: Add staff reply
export async function addStaffReply(ticketId: string, message: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        // Check if user is admin
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        });

        if (!user?.isAdmin) {
            return { success: false, error: "Admin access required" };
        }

        const reply = await prisma.ticketMessage.create({
            data: {
                ticketId,
                content: message,
                senderId: session.user.id,
                senderName: user.name || "Support Team",
                isAdmin: true
            }
        });

        // Update ticket status to OPEN (staff responded)
        await prisma.supportTicket.update({
            where: { id: ticketId },
            data: { status: "open" }
        });

        revalidatePath(`/admin/support/${ticketId}`);
        return { success: true, data: reply };
    } catch (error) {
        console.error("Error adding staff reply:", error);
        return { success: false, error: "Failed to add reply" };
    }
}

