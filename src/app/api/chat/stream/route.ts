import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limiter";
import { GeminiProvider } from "@/lib/ai-providers";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
    try {
        // 1. Get Client IP & Rate Limit
        const forwardedFor = request.headers.get("x-forwarded-for") || "";
        const realIP = request.headers.get("x-real-ip") || "";
        const clientIP = forwardedFor.split(",")[0].trim() || realIP || "127.0.0.1";

        const rateLimit = await checkRateLimit(clientIP, "/api/chat");
        if (!rateLimit.allowed) {
            return new NextResponse(
                "Rate limit exceeded",
                { status: 429, headers: { "X-RateLimit-Remaining": "0" } }
            );
        }

        // 2. Parse Body
        const body = await request.json();
        const { username, message, history = [] } = body;

        if (!username || !message) {
            return new NextResponse("Bad Request", { status: 400 });
        }

        // 3. User Check (basic validation for stream)
        const user = await prisma.user.findUnique({
            where: { username },
            select: { id: true, name: true, publicProfile: { select: { systemPrompt: true } } }
        });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        // Prepare context
        let systemInstruction = user.publicProfile?.systemPrompt || `Sen ${user.name} adlı kişinin AI dijital ikizisin.`;

        // 4. Initialize Provider and Stream
        const gemini = new GeminiProvider();
        
        // Format history
        const sanitizedHistory = history.map((h: any) => ({
            role: h.role === "user" ? "user" : "model",
            content: h.content
        }));
        sanitizedHistory.push({ role: "user", content: message });

        const geminiResponse = await gemini.streamResponse(sanitizedHistory, systemInstruction);

        // We return the raw SSE response stream directly to the client!
        return new NextResponse(geminiResponse.body, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        });

    } catch (error: any) {
        console.error("Streaming API Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
