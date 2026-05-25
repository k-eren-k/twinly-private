import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST: Register/update viewer session
// GET: Get current viewer count
export async function POST(request: NextRequest) {
    try {
        const { username, sessionId } = await request.json();

        if (!username || !sessionId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Upsert session - update lastPing if exists, create if not
        await prisma.liveSession.upsert({
            where: {
                username_sessionId: { username, sessionId }
            },
            update: {
                lastPing: new Date()
            },
            create: {
                username,
                sessionId,
                lastPing: new Date()
            }
        });

        // Clean up stale sessions (older than 30 seconds)
        const cutoff = new Date(Date.now() - 30000);
        await prisma.liveSession.deleteMany({
            where: {
                lastPing: { lt: cutoff }
            }
        });

        // Count active sessions for this username
        const count = await prisma.liveSession.count({
            where: {
                username,
                lastPing: { gte: cutoff }
            }
        });

        return NextResponse.json({ count });
    } catch (error) {
        console.error("Live viewers error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get("username");

        if (!username) {
            return NextResponse.json({ error: "Username required" }, { status: 400 });
        }

        // Count active sessions (within last 30 seconds)
        const cutoff = new Date(Date.now() - 30000);
        const count = await prisma.liveSession.count({
            where: {
                username,
                lastPing: { gte: cutoff }
            }
        });

        return NextResponse.json({ count });
    } catch (error) {
        console.error("Live viewers error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

