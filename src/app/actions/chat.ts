"use server";

import { getGeminiResponse, detectBookingIntent } from "@/lib/gemini";
import prisma from "@/lib/db";
import { getUserSubscriptionById } from "@/lib/subscription";
import { checkRateLimit } from "@/lib/rate-limiter";
import { logSecurityEvent } from "@/lib/security-logger";
import { saveChatMessage } from "@/app/actions/analytics";
import { headers } from "next/headers";

export async function executeChatAction(payload: {
    username: string;
    message: string;
    history: { role: "user" | "model"; content: string }[];
    source?: string;
}) {
    const startTime = Date.now();
    let clientIP = "unknown";

    try {
        const reqHeaders = await headers();
        const userAgent = reqHeaders.get("user-agent") || "";
        
        // Extract IP securely from headers
        const forwardedFor = reqHeaders.get("x-forwarded-for") || "";
        const cfIP = reqHeaders.get("cf-connecting-ip") || "";
        const realIP = reqHeaders.get("x-real-ip") || "";
        
        clientIP = cfIP || forwardedFor.split(",")[0].trim() || realIP || "127.0.0.1";

        // 1. Rate Limit Check
        const rateLimit = await checkRateLimit(clientIP, "/api/chat");
        if (!rateLimit.allowed) {
            await logSecurityEvent("API_RATE_LIMITED", clientIP, {
                endpoint: "ServerAction:executeChatAction",
                remaining: rateLimit.remaining,
                blocked: rateLimit.blocked,
                reason: rateLimit.reason,
            }, { userAgent, path: "executeChatAction" });

            return {
                error: rateLimit.blocked
                    ? "Erişim geçici olarak engellendi. 🚫"
                    : "Çok hızlı gidiyorsun! 🚦",
                code: rateLimit.blocked ? "BLOCKED" : "RATE_LIMITED",
            };
        }

        const { username, message, history = [], source = "web" } = payload;

        if (!username || !message || message.length > 1000) {
            return { error: "Geçersiz parametreler.", code: "BAD_REQUEST" };
        }

        // 2. User Check
        const user = await prisma.user.findUnique({
            where: { username },
            select: { id: true }
        });

        if (!user) {
            return { error: "Kullanıcı bulunamadı.", code: "NOT_FOUND" };
        }

        const subscription = await getUserSubscriptionById(user.id);
        const isPro = subscription?.tier === "pro" || subscription?.tier === "enterprise";

        // Clean History
        const sanitizedHistory = (Array.isArray(history) ? history : [])
            .filter((h: any) => h && typeof h.content === "string")
            .slice(-20);

        // Free Limit Check
        if (!isPro && sanitizedHistory.length >= 6) {
            return {
                error: "Konuşma limiti doldu. Devam etmek için Pro abonelik gerekir.",
                code: "FREE_LIMIT_REACHED"
            };
        }

        // 3. AI Execution
        const intentResult = detectBookingIntent(message);
        const result = await getGeminiResponse(username, message, sanitizedHistory);

        if (result.error) {
            if (result.error === "User not found") {
                return { error: "Kullanıcı bulunamadı.", code: "NOT_FOUND" };
            }
            if (!result.response) {
                return { error: result.error, code: "AI_ERROR" };
            }
        }

        // 4. Background Analytics
        const sessionId = reqHeaders.get("x-session-id") || "anonymous";
        saveChatMessage(username, sessionId, "user", message, source).catch(console.error);
        if (result.response) {
            saveChatMessage(username, sessionId, "assistant", result.response, source).catch(console.error);
        }

        return {
            success: true,
            response: result.response,
            bookingIntent: intentResult,
            responseTime: Date.now() - startTime,
        };

    } catch (error: any) {
        console.error("Critical Server Action Error [Chat]:", {
            message: error?.message,
            stack: error?.stack,
            ip: clientIP
        });
        return {
            error: "Yapay zeka yanıtı alınırken bir hata oluştu.",
            code: "INTERNAL_ERROR",
        };
    }
}
