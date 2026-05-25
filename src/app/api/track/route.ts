import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// Helper to detect device from user agent
function getDevice(userAgent: string | null): string {
    if (!userAgent) return "desktop";
    const ua = userAgent.toLowerCase();
    if (/mobile|android|iphone|ipad|phone/i.test(ua)) {
        if (/ipad|tablet/i.test(ua)) return "tablet";
        return "mobile";
    }
    return "desktop";
}

// Get geolocation from IP using free API
async function getGeoFromIP(ip: string | null): Promise<{ country: string | null; city: string | null }> {
    if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168") || ip.startsWith("10.")) {
        // Local development - return Turkey as default
        return { country: "Turkey", city: "Istanbul" };
    }

    try {
        // Using ip-api.com (free, no API key needed, 45 req/min limit)
        // Note: Using https is more secure and reliable in production
        const response = await fetch(`https://demo.ip-api.com/json/${ip}?fields=status,country,city`, {
            next: { revalidate: 86400 }, // Cache for 24 hours
            signal: AbortSignal.timeout(3000) // 3s timeout
        });

        if (response.ok) {
            const data = await response.json();
            if (data.status === "success") {
                return {
                    country: data.country || null,
                    city: data.city || null
                };
            }
        }
    } catch (error) {
        console.error("Geo lookup error:", error);
    }

    return { country: null, city: null };
}

// Helper to detect browser from user agent
function getBrowser(userAgent: string | null): string | null {
    if (!userAgent) return null;
    const ua = userAgent.toLowerCase();
    if (ua.includes("edg/")) return "Edge";
    if (ua.includes("opr/") || ua.includes("opera")) return "Opera";
    if (ua.includes("firefox")) return "Firefox";
    if (ua.includes("chrome") && !ua.includes("edg/")) return "Chrome";
    if (ua.includes("safari") && !ua.includes("chrome")) return "Safari";
    if (ua.includes("msie") || ua.includes("trident")) return "IE";
    return "Other";
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, eventType, metadata } = body;

        if (!username || !eventType) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { username: username.toLowerCase() },
            select: { id: true }
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const userAgent = request.headers.get("user-agent");
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
            || request.headers.get("x-real-ip")
            || "127.0.0.1";

        // Get geolocation from IP
        const geo = await getGeoFromIP(ip);

        // Extract referrer from metadata or request header
        const referrer = metadata?.referrer || request.headers.get("referer") || null;

        await prisma.analyticsEvent.create({
            data: {
                userId: user.id,
                eventType,
                metadata: metadata ? JSON.stringify(metadata) : null,
                userAgent: userAgent || null,
                visitorIp: ip ? ip.split('.').slice(0, 2).join('.') + '.x.x' : null, // Anonymize
                device: getDevice(userAgent),
                browser: getBrowser(userAgent),
                referrer: referrer,
                country: geo.country,
                city: geo.city,
                sessionId: metadata?.sessionId || null,
            }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Track event error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

