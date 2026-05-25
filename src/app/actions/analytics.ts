"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { isPremiumUser } from "@/lib/subscription";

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

// Track a page view or event
export async function trackEvent(
    username: string,
    eventType: "page_view" | "link_click" | "chat_started" | "booking_request",
    metadata?: Record<string, unknown>,
    headers?: { userAgent?: string; ip?: string }
) {
    try {
        const user = await prisma.user.findUnique({
            where: { username },
            select: { id: true }
        });

        if (!user) return { success: false };

        await prisma.analyticsEvent.create({
            data: {
                userId: user.id,
                eventType,
                metadata: metadata ? JSON.stringify(metadata) : null,
                userAgent: headers?.userAgent || null,
                visitorIp: headers?.ip ? headers.ip.split('.').slice(0, 2).join('.') + '.x.x' : null, // Anonymize
                device: getDevice(headers?.userAgent || null),
                sessionId: metadata?.sessionId as string || null,
            }
        });

        return { success: true };
    } catch (error) {
        console.error("Track event error:", error);
        return { success: false };
    }
}

// Save chat message for analytics
export async function saveChatMessage(
    username: string,
    sessionId: string,
    role: "user" | "assistant",
    content: string,
    source: string = "web"
) {
    try {
        await prisma.chatMessage.create({
            data: {
                profileUsername: username,
                question: role === "user" ? content.substring(0, 500) : "",
                response: role === "assistant" ? content.substring(0, 2000) : "",
                source: source,
            }
        });

        return { success: true };
    } catch (error) {
        console.error("Save chat error:", error);
        return { success: false };
    }
}

// Get analytics for dashboard
export async function getAnalytics(timeRange: "7d" | "30d" | "90d" = "7d") {
    const session = await auth();
    if (!session?.user?.id) {
        return null;
    }

    const isPremium = await isPremiumUser();

    const daysMap = { "7d": 7, "30d": 30, "90d": 90 };
    const days = daysMap[timeRange];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Previous period for comparison
    const prevStartDate = new Date();
    prevStartDate.setDate(prevStartDate.getDate() - (days * 2));
    const prevEndDate = new Date();
    prevEndDate.setDate(prevEndDate.getDate() - days);

    try {
        // Get all events for this user in the time range
        const events = await prisma.analyticsEvent.findMany({
            where: {
                userId: session.user.id,
                createdAt: { gte: startDate }
            },
            orderBy: { createdAt: "desc" }
        });

        // Get previous period events for comparison
        const prevEvents = await prisma.analyticsEvent.findMany({
            where: {
                userId: session.user.id,
                createdAt: { gte: prevStartDate, lt: prevEndDate }
            }
        });

        // Get user's username for ChatMessage queries
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { username: true }
        });

        // Get chat messages (using profileUsername)
        const chats = await prisma.chatMessage.findMany({
            where: {
                profileUsername: user?.username || "",
                createdAt: { gte: startDate }
            },
            orderBy: { createdAt: "desc" }
        });

        // Previous period chats
        const prevChats = await prisma.chatMessage.findMany({
            where: {
                profileUsername: user?.username || "",
                createdAt: { gte: prevStartDate, lt: prevEndDate }
            }
        });

        // Get appointments
        const appointments = await prisma.appointment.findMany({
            where: {
                hostId: session.user.id,
                createdAt: { gte: startDate }
            }
        });

        // Previous period appointments
        const prevAppointments = await prisma.appointment.findMany({
            where: {
                hostId: session.user.id,
                createdAt: { gte: prevStartDate, lt: prevEndDate }
            }
        });

        // Get links from profile for click tracking
        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id },
            select: { links: true }
        });
        const links = profile?.links ? JSON.parse(profile.links) : [];

        // Calculate stats
        const pageViews = events.filter((e: any) => e.eventType === "page_view");
        const linkClicks = events.filter((e: any) => e.eventType === "link_click");

        // Count meaningful chat sessions
        const chatSessions = chats.filter((c: any) => c.question && c.question.length > 0);

        // Views by day
        const viewsByDay: Record<string, { views: number; chats: number }> = {};
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        // Initialize for the selected time range
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            viewsByDay[dateStr] = { views: 0, chats: 0 };
        }

        pageViews.forEach((e: any) => {
            const dateStr = e.createdAt.toISOString().split('T')[0];
            if (viewsByDay[dateStr]) {
                viewsByDay[dateStr].views++;
            }
        });

        chats.filter((c: any) => c.question && c.question.length > 0).forEach((c: any) => {
            const dateStr = c.createdAt.toISOString().split('T')[0];
            if (viewsByDay[dateStr]) {
                viewsByDay[dateStr].chats++;
            }
        });

        // Format for Recharts
        const chartData = Object.entries(viewsByDay).map(([date, counts]) => {
            const d = new Date(date);
            let label = "";
            if (days <= 7) {
                label = dayNames[d.getDay()];
            } else {
                label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            }
            return {
                day: label,
                fullDate: date,
                ...counts
            };
        });

        // Device breakdown
        const devices = { mobile: 0, desktop: 0, tablet: 0 };
        pageViews.forEach((e: any) => {
            const device = (e.device || "desktop") as keyof typeof devices;
            if (devices[device] !== undefined) {
                devices[device]++;
            }
        });

        // Country breakdown
        const countryCounts: Record<string, number> = {};
        pageViews.forEach((e: any) => {
            const country = e.country || "Unknown";
            countryCounts[country] = (countryCounts[country] || 0) + 1;
        });

        // Link clicks
        const linkClickCounts: Record<string, number> = {};
        linkClicks.forEach((e: any) => {
            if (e.metadata) {
                try {
                    const meta = JSON.parse(e.metadata);
                    const linkName = meta.linkName || "Unknown";
                    linkClickCounts[linkName] = (linkClickCounts[linkName] || 0) + 1;
                } catch { }
            }
        });

        // Chat topics (removed in new schema for now)
        const topicCounts: Record<string, number> = {};

        // Recent visitors (last 10 page views)
        const recentVisitors = pageViews.slice(0, 10).map((e: any) => ({
            time: getRelativeTime(e.createdAt),
            location: e.city && e.country ? `${e.city}, ${e.country}` : e.country || "Türkiye",
            device: (e.device && e.device.toLowerCase() !== "unknown") ? e.device : "desktop"
        }));

        // Calculate change percentages
        const prevPageViews = prevEvents.filter((e: any) => e.eventType === "page_view").length;
        const prevChatSessions = prevChats.filter((c: any) => c.question && c.question.length > 0).length;
        const prevBookingsCount = prevAppointments.length;

        const calcChange = (current: number, previous: number): number => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return Math.round(((current - previous) / previous) * 100);
        };

        // Calculate average session time from page views (estimate based on time between events)
        let avgSessionMinutes = 0;
        if (pageViews.length >= 2) {
            const sessionTimes: number[] = [];
            const sessionGroups: Record<string, Date[]> = {};

            pageViews.forEach((e: any) => {
                const sessionKey = e.sessionId || e.visitorIp || "default";
                if (!sessionGroups[sessionKey]) sessionGroups[sessionKey] = [];
                sessionGroups[sessionKey].push(e.createdAt);
            });

            Object.values(sessionGroups).forEach((times: any) => {
                if (times.length >= 2) {
                    const sorted = times.sort((a: any, b: any) => a.getTime() - b.getTime());
                    const duration = (sorted[sorted.length - 1].getTime() - sorted[0].getTime()) / 60000;
                    if (duration > 0 && duration < 60) { // Filter out unrealistic durations
                        sessionTimes.push(duration);
                    }
                }
            });

            if (sessionTimes.length > 0) {
                avgSessionMinutes = sessionTimes.reduce((a, b) => a + b, 0) / sessionTimes.length;
            }
        }

        const avgMinutes = Math.floor(avgSessionMinutes) || 2;
        const avgSeconds = Math.round((avgSessionMinutes % 1) * 60) || 30;

        return {
            isPremium,
            totalViews: pageViews.length,
            totalChats: chatSessions.length,
            totalBookings: appointments.length,
            avgSessionTime: `${avgMinutes}:${avgSeconds.toString().padStart(2, '0')}`,
            viewsChange: calcChange(pageViews.length, prevPageViews),
            chatsChange: calcChange(chatSessions.length, prevChatSessions),
            bookingsChange: calcChange(appointments.length, prevBookingsCount),
            viewsByDay: chartData,
            topLinks: links.map((link: { title: string }) => ({
                name: link.title,
                clicks: linkClickCounts[link.title] || 0
            })).sort((a: { clicks: number }, b: { clicks: number }) => b.clicks - a.clicks).slice(0, 5),
            devices,
            countries: Object.entries(countryCounts)
                .map(([name, visitors]) => ({ name, visitors, flag: getFlag(name) }))
                .sort((a, b) => b.visitors - a.visitors)
                .slice(0, 5),
            recentVisitors,
            chatTopics: Object.entries(topicCounts)
                .map(([topic, count]) => ({ topic, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5),
        };
    } catch (error) {
        console.error("Get analytics error:", error);
        return null;
    }
}

function getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

function getFlag(country: string): string {
    const flags: Record<string, string> = {
        "Turkey": "🇹🇷",
        "United States": "🇺🇸",
        "Germany": "🇩🇪",
        "United Kingdom": "🇬🇧",
        "France": "🇫🇷",
        "Netherlands": "🇳🇱",
        "Spain": "🇪🇸",
        "Italy": "🇮🇹",
        "Canada": "🇨🇦",
        "Australia": "🇦🇺",
        "Unknown": "🌍"
    };
    return flags[country] || "🌍";
}

