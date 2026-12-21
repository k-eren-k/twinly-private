import { isAdminRequest } from "@/lib/admin-guard";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET - List all users
export async function GET(request: NextRequest) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");
        const subscriptionType = searchParams.get("subscriptionType");

        const where: Record<string, unknown> = {};

        if (search) {
            where.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
                { username: { contains: search } }
            ];
        }

        if (subscriptionType && subscriptionType !== "all") {
            where.subscriptionType = subscriptionType;
        }

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                name: true,
                username: true,
                isPremium: true,
                isAdmin: true,
                subscriptionType: true,
                subscriptionEndsAt: true,
                createdAt: true,
                _count: {
                    select: {
                        supportTickets: true,
                        knowledgeBlocks: true
                    }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json({ users });
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

// PATCH - Update user
export async function PATCH(request: NextRequest) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { id, isAdmin, isPremium, subscriptionType, subscriptionEndsAt } = body;

        if (!id) {
            return NextResponse.json({ error: "User ID is required" }, { status: 400 });
        }

        const updateData: Record<string, unknown> = {};
        if (isAdmin !== undefined) updateData.isAdmin = isAdmin;
        if (isPremium !== undefined) updateData.isPremium = isPremium;
        if (subscriptionType !== undefined) updateData.subscriptionType = subscriptionType;
        if (subscriptionEndsAt !== undefined) updateData.subscriptionEndsAt = subscriptionEndsAt ? new Date(subscriptionEndsAt) : null;

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: {
                id: true,
                email: true,
                name: true,
                username: true,
                isPremium: true,
                isAdmin: true,
                subscriptionType: true,
                subscriptionEndsAt: true
            }
        });

        return NextResponse.json({ user });
    } catch (error) {
        console.error("Error updating user:", error);
        return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
    }
}

