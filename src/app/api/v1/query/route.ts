import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSmartAIResponse } from "@/lib/gemini";

export async function POST(req: NextRequest) {
    const apiKey = req.headers.get("x-api-key");

    if (!apiKey) {
        return NextResponse.json({ error: "API key is required in x-api-key header" }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { apiKey },
            include: {
                subscription: true,
            }
        });

        if (!user) {
            return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
        }

        if (!user.isPremium) {
            return NextResponse.json({ error: "Premium subscription required for API access" }, { status: 403 });
        }

        // Rate Limiting Logic
        const now = new Date();
        const lastReset = new Date(user.apiLastReset);
        const isSameDay = now.toDateString() === lastReset.toDateString();

        // Daily Limit Check
        if (isSameDay && user.apiUsageCount >= user.apiDailyLimit) {
            return NextResponse.json({ error: "Daily API limit reached" }, { status: 429 });
        }

        // Minute Limit Check (Simplified: Check if usage in last minute exceeds limit)
        // For a more robust solution, we would need a Redis-based rolling window or a dedicated table.
        // Given the constraints, we'll reset daily and track total daily usage.

        const body = await req.json();
        const { question, history = [] } = body;

        if (!question) {
            return NextResponse.json({ error: "Question is required in request body" }, { status: 400 });
        }

        // Generate AI Response
        const aiResponse = await getSmartAIResponse(user.username, question, history);

        if (aiResponse.error) {
            if (aiResponse.error === "User not found") {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }
            if (!aiResponse.response) {
                return NextResponse.json({ error: aiResponse.error }, { status: 500 });
            }
        }

        // Update Usage Count
        await prisma.user.update({
            where: { id: user.id },
            data: {
                apiUsageCount: isSameDay ? { increment: 1 } : 1,
                apiLastReset: now,
            },
        });

        return NextResponse.json({
            response: aiResponse.response,
            usage: {
                remaining: user.apiDailyLimit - (isSameDay ? user.apiUsageCount + 1 : 1),
                limit: user.apiDailyLimit,
            }
        });

    } catch (error: any) {
        console.error("API Query Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

