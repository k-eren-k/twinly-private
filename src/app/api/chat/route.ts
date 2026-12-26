import { NextRequest, NextResponse } from "next/server";
import { getGeminiResponse, streamSmartAIResponse, detectBookingIntent } from "@/lib/gemini";
import { findChatProfile } from "@/lib/profile-access";
import { getUserSubscriptionById } from "@/lib/subscription";
import { checkRateLimit, getClientIP } from "@/lib/rate-limiter";
import { logSecurityEvent } from "@/lib/security-logger";
import { saveChatExchange } from "@/app/actions/analytics";

// Bu satırı ekleyerek Edge Runtime hatalarının önüne geçiyoruz
export const runtime = 'nodejs';

function normalizeOrigin(origin: string): string {
    try {
        const url = new URL(origin);
        return `${url.protocol}//${url.hostname}${url.port ? `:${url.port}` : ""}`;
    } catch {
        return origin.replace(/\/+$|\s+/g, "");
    }
}

function normalizeHost(host: string): string {
    return host.replace(/:\d+$/, "").replace(/^www\./i, "").toLowerCase();
}

function isSameOrigin(origin: string, host: string): boolean {
    try {
        const normalizedOrigin = normalizeOrigin(origin);
        const normalizedHost = normalizeHost(host);
        const url = new URL(normalizedOrigin);
        return url.hostname.replace(/^www\./i, "") === normalizedHost;
    } catch {
        return false;
    }
}

// İzin verilen adresler listesi
const ALLOWED_ORIGINS = [
    process.env.NEXT_PUBLIC_APP_URL,
    "https://twinly.me",
    "https://twinly.me",
    "https://twinly.me",
    "https://www.twinly.me",
    "https://twinly.me/",
    "https://www.twinly.me/",
]
    .filter((url): url is string => Boolean(url))
    .map(url => {
        // Eğer protocol yoksa ekle (örn: twinly.me -> https://twinly.me)
        if (url && !url.startsWith("http")) {
            return normalizeOrigin(`https://${url}`);
        }
        return normalizeOrigin(url);
    })
    .filter(Boolean);

export async function POST(request: NextRequest) {
    const startTime = Date.now();
    let clientIP = "unknown";

    try {
        clientIP = getClientIP(request);
        const userAgent = request.headers.get("user-agent") || "";

        // Hız Sınırı Kontrolü
        const rateLimit = await checkRateLimit(clientIP, "/api/chat");

        if (!rateLimit.allowed) {
            await logSecurityEvent("API_RATE_LIMITED", clientIP, {
                endpoint: "/api/chat",
                remaining: rateLimit.remaining,
                blocked: rateLimit.blocked,
                reason: rateLimit.reason,
            }, { userAgent, path: "/api/chat" });

            const headers = new Headers();
            headers.set("Retry-After", String(rateLimit.retryAfter || 60));
            headers.set("X-RateLimit-Remaining", "0");
            headers.set("X-RateLimit-Reset", String(rateLimit.resetInSeconds));

            return NextResponse.json(
                {
                    error: rateLimit.blocked
                        ? "Erişim geçici olarak engellendi. 🚫"
                        : "Çok hızlı gidiyorsun! 🚦",
                    code: rateLimit.blocked ? "BLOCKED" : "RATE_LIMITED",
                    retryAfter: rateLimit.retryAfter
                },
                { status: rateLimit.blocked ? 403 : 429, headers }
            );
        }

        // Güvenlik: Origin ve Host Kontrolü
        const origin = request.headers.get("origin");
        const host = request.headers.get("host");

        const isLocalNetwork = origin && (
            origin.startsWith("http://192.168.") ||
            origin.startsWith("http://10.") ||
            origin.startsWith("http://172.")
        );

        const normalizedOrigin = origin ? normalizeOrigin(origin) : null;
        const referer = request.headers.get("referer");
        const normalizedReferer = referer ? normalizeOrigin(referer) : null;
        
        const isSameHost = (origin && host && isSameOrigin(origin, host)) || 
                          (referer && host && isSameOrigin(referer, host));

        const isAllowedOrigin = (normalizedOrigin && ALLOWED_ORIGINS.includes(normalizedOrigin)) || 
                               (normalizedReferer && ALLOWED_ORIGINS.includes(normalizedReferer));

        if (origin && !isAllowedOrigin && !isLocalNetwork && !isSameHost) {
            console.warn("Unauthorized Origin Blocked:", { origin, host, referer, normalizedOrigin });
            await logSecurityEvent("SUSPICIOUS_ACTIVITY", clientIP, {
                reason: "Invalid origin",
                origin,
                host,
                referer,
            }, { userAgent, path: "/api/chat" });

            return NextResponse.json(
                { error: "Unauthorized access", code: "INVALID_ORIGIN" },
                { status: 403 }
            );
        }

        // Bot Engelleme
        const botPatterns = ["curl", "wget", "python-requests", "scrapy", "httpclient", "go-http-client"];
        if (botPatterns.some(pattern => userAgent.toLowerCase().includes(pattern))) {
            return NextResponse.json({ error: "No bots allowed", code: "BOT_DETECTED" }, { status: 403 });
        }

        // Body Parse ve Validasyon
        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: "Invalid JSON", code: "INVALID_BODY" }, { status: 400 });
        }

        const { username: requestedUsername, history } = body ?? {};
        const message = typeof body?.message === "string" ? body.message.trim() : "";
        const source = body?.source === "voice" ? "voice" : "web";

        if (typeof requestedUsername !== "string" || !requestedUsername || !message) {
            return NextResponse.json({ error: "Invalid parameters", code: "BAD_REQUEST" }, { status: 400 });
        }
        if (message.length > 1000) {
            return NextResponse.json({ error: "Message is too long", code: "MESSAGE_TOO_LONG" }, { status: 400 });
        }

        // Kullanıcı ve Abonelik Kontrolü
        const user = await findChatProfile(requestedUsername);

        if (!user) {
            return NextResponse.json({ error: "User not found", code: "NOT_FOUND" }, { status: 404 });
        }

        const { username } = user;
        const subscription = await getUserSubscriptionById(user.id);
        const isPro = subscription?.tier === "pro" || subscription?.tier === "enterprise";

        // Geçmiş Mesaj Temizliği
        const sanitizedHistory = (Array.isArray(history) ? history : [])
            .filter((h: any) => h && typeof h.content === "string" && (h.role === "user" || h.role === "model"))
            .slice(-20)
            .map((h: any) => ({ role: h.role as "user" | "model", content: h.content.slice(0, 4000) as string }));

        // Ücretsiz Kullanıcı Sınırı (3 Soru-Cevap)
        if (!isPro && sanitizedHistory.length >= 6) {
            return NextResponse.json({
                error: "Konuşma limiti doldu. Devam etmek için Pro abonelik gerekir.",
                code: "FREE_LIMIT_REACHED"
            }, { status: 403 });
        }

        const intentResult = detectBookingIntent(message);

        if (body.stream === true) {
            const parts = streamSmartAIResponse(username, message, sanitizedHistory);
            const encoder = new TextEncoder();
            let full = "";
            return new Response(new ReadableStream<Uint8Array>({
                async pull(controller) {
                    try {
                        const { done, value } = await parts.next();
                        if (!done) {
                            full += value;
                            controller.enqueue(encoder.encode(value));
                            return;
                        }
                        await saveChatExchange(username, message, full, source);
                        controller.close();
                    } catch (error) {
                        await saveChatExchange(username, message, full, source);
                        controller.error(error);
                    }
                },
                async cancel() {
                    await parts.return(undefined);
                    await saveChatExchange(username, message, full, source);
                },
            }), {
                headers: {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Cache-Control": "no-store",
                    "X-Accel-Buffering": "no",
                    "X-Booking-Intent": intentResult.isBookingIntent ? "1" : "0",
                },
            });
        }

        const result = await getGeminiResponse(username, message, sanitizedHistory);

        if (result.error) {
            if (result.error === "User not found") {
                return NextResponse.json({ error: "User not found", code: "NOT_FOUND" }, { status: 404 });
            }
            // Eğer fallback response varsa 500 dönme, kullanıcıya göster
            if (!result.response) {
                console.error(`[Chat API] AI Error (no fallback): ${result.error}`);
                return NextResponse.json({ error: result.error, code: "AI_ERROR" }, { status: 500 });
            }
        }

        // Analytics (Arka planda çalışır)
        void saveChatExchange(username, message, result.response ?? "", source);

        // Başarılı Yanıt
        const response = NextResponse.json({
            response: result.response,
            bookingIntent: intentResult,
        });

        response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
        response.headers.set("X-Response-Time", String(Date.now() - startTime));

        return response;

    } catch (error: any) {
        const totalTime = Date.now() - startTime;
        console.error(`[Chat API] ❌ CRITICAL ERROR after ${totalTime}ms:`, {
            message: error?.message,
            name: error?.name,
            code: error?.code,
            cause: error?.cause?.message || error?.cause,
            ip: clientIP,
            stack: error?.stack?.split('\n').slice(0, 5).join('\n'),
        });
        return NextResponse.json({ 
            error: "Yapay zeka yanıtı alınırken bir hata oluştu.", 
            code: "INTERNAL_ERROR",
            debug: process.env.NODE_ENV === "development" ? error?.message : undefined
        }, { status: 500 });
    }
}

// Diğer metodları engelle
export async function GET() { return NextResponse.json({ error: "Method not allowed" }, { status: 405 }); }
export async function PUT() { return NextResponse.json({ error: "Method not allowed" }, { status: 405 }); }
export async function DELETE() { return NextResponse.json({ error: "Method not allowed" }, { status: 405 }); }