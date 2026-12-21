import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { ADMIN_SESSION_COOKIE, verifyAdminToken } from "@/lib/admin-token";
import { applySecurityHeaders } from "@/lib/security-headers";

// Auth.js yapılandırması
const { auth } = NextAuth(authConfig);

const isDevelopment = process.env.NODE_ENV === "development";
const LOCALHOST_IPS = ["127.0.0.1", "::1", "localhost", "::ffff:127.0.0.1"];

// ============================================================
// EDGE-COMPATIBLE IN-MEMORY RATE LIMITING & DDOS PROTECTION
// ============================================================

interface TokenBucket {
    tokens: number;
    lastRefill: number;
    blockedUntil: number;
}

const BUCKET_CAPACITY = 100;
const REFILL_RATE = 10; // tokens per second
const BLOCK_SECONDS = 60;

const bucketStore = new Map<string, TokenBucket>();

function getOrCreateBucket(ip: string): TokenBucket {
    let bucket = bucketStore.get(ip);
    if (!bucket) {
        // Simple memory management
        if (bucketStore.size > 10000) {
            const firstKey = bucketStore.keys().next().value;
            if (firstKey) bucketStore.delete(firstKey);
        }
        bucket = { tokens: BUCKET_CAPACITY, lastRefill: Date.now(), blockedUntil: 0 };
        bucketStore.set(ip, bucket);
    }
    return bucket;
}

function consumeToken(bucket: TokenBucket): boolean {
    const now = Date.now();
    const elapsed = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(BUCKET_CAPACITY, bucket.tokens + elapsed * REFILL_RATE);
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
        bucket.tokens -= 1;
        return true;
    }
    return false;
}

// Edge-compatible rate limit check
function edgeRateLimit(ip: string): { allowed: boolean; blocked: boolean } {
    const bucket = getOrCreateBucket(ip);
    const now = Date.now();

    if (bucket.blockedUntil > now) {
        return { allowed: false, blocked: true };
    }

    if (!consumeToken(bucket)) {
        bucket.blockedUntil = now + BLOCK_SECONDS * 1000;
        return { allowed: false, blocked: true };
    }

    return { allowed: true, blocked: false };
}

// Edge-compatible IP extraction
function getClientIP(request: NextRequest): string {
    const cfIP = request.headers.get("cf-connecting-ip");
    if (cfIP) return cfIP;

    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) return forwardedFor.split(",")[0].trim();

    const realIP = request.headers.get("x-real-ip");
    if (realIP) return realIP;

    return "127.0.0.1";
}

export default auth(async function middleware(request: NextRequest) {
    const ip = getClientIP(request);
    const path = request.nextUrl.pathname;
    const hostname = request.headers.get("host") || "";

    // 0. www → non-www 301 Redirect (CORS/Paddle iframe hatalarını önler)
    if (hostname.startsWith("www.")) {
        const newUrl = new URL(request.url);
        newUrl.host = hostname.replace("www.", "");
        return NextResponse.redirect(newUrl, 301);
    }

    // 1. Statik dosya kontrolü (En üstte olmalı ki boşuna işlem yapmasın)
    if (
        path.startsWith("/_next") || 
        path.includes("/api/auth") || // Auth API'lerini limit dışı bırak
        path.startsWith("/favicon") || 
        path.includes(".")
    ) {
        return NextResponse.next();
    }

    const isLocalhost = isDevelopment && (LOCALHOST_IPS.includes(ip) || ip.startsWith("fp_"));

    // 2. Güvenlik Kontrolleri (Sadece Prod ve API/Sayfa isteklerinde)
    if (!isLocalhost) {
        // API & DDoS Rate Limit (Edge-compatible, Redis yok)
        if (path.startsWith("/api/")) {
            const rateCheck = edgeRateLimit(ip);
            if (!rateCheck.allowed) {
                return new NextResponse(
                    JSON.stringify({
                        error: rateCheck.blocked ? "Erişim engellendi. 🚫" : "Çok hızlı gidiyorsun! 🚦",
                        code: rateCheck.blocked ? "BLOCKED" : "RATE_LIMITED",
                    }),
                    { 
                        status: rateCheck.blocked ? 403 : 429,
                        headers: { "Content-Type": "application/json" } 
                    }
                );
            }
        }

        // DDoS Kontrolü (sayfa istekleri)
        const ddosCheck = edgeRateLimit(`ddos:${ip}`);
        if (!ddosCheck.allowed) {
            return new NextResponse("Security Block", { status: 429 });
        }
    }

    // 3. Admin Rotası Koruması
    if (path.startsWith("/admin") && !path.startsWith("/admin-login")) {
        const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
        if (!(await verifyAdminToken(adminSession)) && !(request as any).auth?.user?.isAdmin) {
            return NextResponse.redirect(new URL("/admin-login", request.url));
        }
    }

    // 4. Yanıtı Hazırla
    const requestHeaders = new Headers(request.headers);
    if (path.startsWith("/admin") || path.startsWith("/admin-login")) {
        requestHeaders.set("x-admin-path", "true");
    }

    const response = NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    });

    // Ülke tespiti
    const country = request.headers.get("x-vercel-ip-country") || "TR";
    response.cookies.set("NEXT_LOCALE_COUNTRY", country);

    // Güvenlik başlıklarını ekle
    const finalResponse = applySecurityHeaders(response);

    // Oturum kalıcılığı yönetimi (Remember Me)
    const rememberMeCookie = finalResponse.cookies.get("remember_me")?.value || request.cookies.get("remember_me")?.value;
    const isRememberMe = rememberMeCookie === "true";

    const setCookies = finalResponse.headers.getSetCookie();
    if (setCookies.length > 0 && !isRememberMe) {
        finalResponse.headers.delete("set-cookie");
        setCookies.forEach((cookieStr) => {
            if (
                cookieStr.includes("next-auth.session-token") ||
                cookieStr.includes("__Secure-next-auth.session-token")
            ) {
                // Max-Age ve Expires özniteliklerini temizle
                let cleanCookie = cookieStr
                    .replace(/Max-Age=[^;]+;?/gi, "")
                    .replace(/Expires=[^;]+;?/gi, "")
                    .replace(/;\s*;/g, ";")
                    .trim();
                if (cleanCookie.endsWith(";")) {
                    cleanCookie = cleanCookie.slice(0, -1);
                }
                finalResponse.headers.append("set-cookie", cleanCookie);
            } else {
                finalResponse.headers.append("set-cookie", cookieStr);
            }
        });
    }

    return finalResponse;
});

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/auth (NextAuth internal routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
    ],
};