import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limiter";
import prisma from "@/lib/db";
import { getGeminiResponse } from "@/lib/gemini";

export async function POST(request: NextRequest) {
    try {
        // 1. Get Client IP & Rate Limit
        const forwardedFor = request.headers.get("x-forwarded-for") || "";
        const realIP = request.headers.get("x-real-ip") || "";
        const clientIP = forwardedFor.split(",")[0].trim() || realIP || "127.0.0.1";

        const rateLimit = await checkRateLimit(clientIP, "/api/chat");
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { error: rateLimit.blocked ? "Erişim geçici olarak engellendi. 🚫" : "Çok hızlı gidiyorsun! 🚦", code: rateLimit.blocked ? "BLOCKED" : "RATE_LIMITED" },
                { status: rateLimit.blocked ? 403 : 429 }
            );
        }

        // 2. Parse Body
        const body = await request.json();
        const { username, message, history = [] } = body;

        if (!username || !message) {
            return NextResponse.json({ error: "Bad Request", code: "BAD_REQUEST" }, { status: 400 });
        }

        // 3. User Check
        const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
        if (!user) {
            return NextResponse.json({ error: "User not found", code: "NOT_FOUND" }, { status: 404 });
        }

        // 4. Use existing non-streaming AI path to generate response
        const sanitizedHistory = (Array.isArray(history) ? history : []).slice(-20).map((h: any) => ({ role: h.role === "user" ? "user" : "model", content: h.content }));

        const start = Date.now();
        const result = await getGeminiResponse(username, message, sanitizedHistory);
        const duration = Date.now() - start;

        if (result.error && !result.response) {
            return NextResponse.json({ error: result.error, code: "AI_ERROR" }, { status: 500 });
        }

        return NextResponse.json({ response: result.response, bookingIntent: null, provider: result.provider, duration });

    } catch (error: any) {
        console.error("Streaming API (now JSON) Error:", error);
        return NextResponse.json({ error: "Internal Server Error", code: "INTERNAL_ERROR" }, { status: 500 });
    }
}
