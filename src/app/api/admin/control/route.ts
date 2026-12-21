import { isAdminRequest } from "@/lib/admin-guard";
import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        // Custom check for admin session if needed, 
        // but middleware usually handles /api/admin routes

        const statuses = await prisma.pageStatus.findMany({
            orderBy: { path: 'asc' }
        });

        return NextResponse.json(statuses);
    } catch (error) {
        console.error("Admin Control GET Error:", error);
        return NextResponse.json({ error: "Failed to fetch page statuses" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const session = await auth();
        const body = await request.json();
        const { path, isEnabled, message } = body;

        if (!path) {
            return NextResponse.json({ error: "Path is required" }, { status: 400 });
        }

        const status = await prisma.pageStatus.upsert({
            where: { path },
            update: {
                isEnabled,
                message, 
                updatedAt: new Date(),
            },
            create: {
                path,
                isEnabled,
                message,
            },
        });

        return NextResponse.json(status);
    } catch (error) {
        console.error("Admin Control POST Error:", error);
        return NextResponse.json({ error: "Failed to update page status" }, { status: 500 });
    }
}

