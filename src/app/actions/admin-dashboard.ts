"use server";

import prisma from "@/lib/db";
import { getSecurityStats } from "@/lib/security-logger";
import { getStats as getDDoSStats } from "@/lib/ddos-protection";
import { checkAdminAuth } from "./admin-auth";

export type AIKeyStat = {
    index: number;
    keyMasked: string;
    status: "active" | "error" | "rate_limited" | "inactive";
    requests: number;
    errors: number;
    lastUsed: string | null;
    errorMessage?: string;
};

export interface EndpointStat {
    endpoint: string;
    count: number;
    avgTime: number;
}

export interface ServiceHealth {
    name: string;
    status: "operational" | "degraded" | "down" | string;
    latency: string;
    uptime?: string;
    message?: string;
    lastCheck?: string;
    uptimeChart?: Array<{ time: number; up: boolean }>;
    details?: Record<string, unknown>;
}

export interface MetricsPayload {
    timestamp: string;
    uptime: {
        seconds: number;
        formatted: string;
    };
    requests: {
        total: number;
        perMinute: number;
        errors: number;
        errorRate: string;
    };
    responseTime: {
        average: string;
        p50: string;
        p95: string;
        p99: string;
    };
    services: ServiceHealth[];
    topEndpoints?: EndpointStat[];
}

export interface HealthSummary {
    status: "healthy" | "degraded" | "unhealthy" | "unknown";
    timestamp: string;
    message: string;
    lastCheck?: string;
}

export interface APIHealthPayload {
    health: HealthSummary;
    metrics: MetricsPayload;
    services: ServiceHealth[];
    endpoints: EndpointStat[];
    aiKeys: AIKeyStat[];
}

export interface HealthServicesPayload {
    timestamp: string;
    overallStatus: string;
    services: ServiceHealth[];
}


// ============== Admin Dashboard Stats ==============

export async function getAdminDashboardStats() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
        // User Stats
        totalUsers,
        premiumUsers,
        newUsersToday,
        bannedUsers,

        // Ticket Stats
        totalTickets,
        openTickets,
        pendingTickets,

        // Content Stats
        blogPosts,
        docArticles,
        faqItems,

        // Security Stats
        securityStats,
        ddosStats
    ] = await Promise.all([
        // Users
        prisma.user.count(),
        prisma.user.count({ where: { isPremium: true } }),
        prisma.user.count({ where: { createdAt: { gte: last24h } } }),
        prisma.user.count({ where: { isBanned: true } }),

        // Tickets
        prisma.supportTicket.count(),
        prisma.supportTicket.count({ where: { status: "open" } }),
        prisma.supportTicket.count({ where: { status: "pending" } }),

        // Content
        prisma.blogPost.count({ where: { published: true } }),
        prisma.docArticle.count({ where: { isPublished: true } }),
        prisma.fAQItem.count({ where: { isPublished: true } }),

        // Security
        getSecurityStats(86400000), // Last 24h
        getDDoSStats()
    ]);

    return {
        users: {
            total: totalUsers,
            premium: premiumUsers,
            newToday: newUsersToday,
            banned: bannedUsers
        },
        tickets: {
            total: totalTickets,
            open: openTickets,
            pending: pendingTickets,
            active: openTickets + pendingTickets
        },
        content: {
            blogs: blogPosts,
            docs: docArticles,
            faqs: faqItems,
            total: blogPosts + docArticles + faqItems
        },
        security: {
            criticalEvents: securityStats.bySeverity?.CRITICAL || 0,
            highEvents: securityStats.bySeverity?.HIGH || 0,
            blockedIPs: ddosStats.blockedIPs,
            trackedIPs: ddosStats.trackedIPs
        }
    };
}

// ============== Recent Activity ==============

export async function getAdminRecentActivity() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    const [recentTickets, recentBlogPosts, recentUsers] = await Promise.all([
        // Recent Tickets
        prisma.supportTicket.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                subject: true,
                status: true,
                category: true,
                createdAt: true,
                user: { select: { name: true, email: true } },
                guestName: true,
                _count: { select: { messages: true } }
            }
        }),

        // Recent Blog Posts
        prisma.blogPost.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                title: true,
                slug: true,
                published: true,
                createdAt: true
            }
        }),

        // Recent Users
        prisma.user.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                subscriptionType: true,
                createdAt: true
            }
        })
    ]);

    return { recentTickets, recentBlogPosts, recentUsers };
}

// ============== Activity Chart Data ==============

export async function getAdminActivityChartData() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    const now = new Date();
    const days: { date: string; users: number; tickets: number }[] = [];

    // Get data for last 7 days
    for (let i = 6; i >= 0; i--) {
        const dayStart = new Date(now);
        dayStart.setDate(dayStart.getDate() - i);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setHours(23, 59, 59, 999);

        const [usersCount, ticketsCount] = await Promise.all([
            prisma.user.count({
                where: {
                    createdAt: { gte: dayStart, lte: dayEnd }
                }
            }),
            prisma.supportTicket.count({
                where: {
                    createdAt: { gte: dayStart, lte: dayEnd }
                }
            })
        ]);

        days.push({
            date: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
            users: usersCount,
            tickets: ticketsCount
        });
    }

    return days;
}

// ============== System Health ==============

export async function getAdminSystemHealth() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    const startTime = Date.now();

    // Test database response time
    await prisma.user.count();
    const dbResponseTime = Date.now() - startTime;

    return {
        database: {
            status: dbResponseTime < 100 ? "healthy" : dbResponseTime < 500 ? "slow" : "critical",
            responseTime: dbResponseTime
        },
        uptime: process.uptime(),
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
        }
    };
}

export async function getAdminAPIHealth(): Promise<APIHealthPayload> {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL || "https://twinly.me").replace(/\/$/, "");

    async function safeFetch<T>(path: string, fallback: T): Promise<T> {
        try {
            const response = await fetch(`${backendUrl}${path}`, { cache: "no-store" });
            if (!response.ok) return fallback;
            return (await response.json()) as T;
        } catch (error) {
            console.warn(`[Admin] Failed to fetch ${path}:`, error);
            return fallback;
        }
    }

    const [health, metrics, services] = await Promise.all([
        safeFetch<HealthSummary>("/api/health", {
            status: "unhealthy",
            timestamp: new Date().toISOString(),
            message: "Unable to reach API health service",
            lastCheck: new Date().toISOString()
        }),
        safeFetch<MetricsPayload>("/api/health/metrics", {
            timestamp: new Date().toISOString(),
            uptime: { seconds: 0, formatted: "0m" },
            requests: { total: 0, perMinute: 0, errors: 0, errorRate: "0%" },
            responseTime: { average: "0ms", p50: "0ms", p95: "0ms", p99: "0ms" },
            services: [],
            topEndpoints: []
        }),
        safeFetch<HealthServicesPayload>("/api/health/services", {
            timestamp: new Date().toISOString(),
            overallStatus: "unknown",
            services: []
        })
    ]);

    const { GeminiProvider, keyMetrics } = await import("@/lib/ai-providers");
    const { AI_CONFIG } = await import("@/lib/ai-config");

    const metricsList = Object.values(keyMetrics);
    const configKeys = AI_CONFIG.GEMINI.API_KEYS;

    // configKeys'deki standart anahtarları haritala
    const aiKeys: any[] = configKeys.map((key, idx) => {
        const metricId = `gemini_${idx}`;
        const metric = keyMetrics[metricId];
        return {
            index: idx,
            key: key, // Admin görsün diye gerçek key ekledik
            keyMasked: `${key.substring(0, 8)}...${key.substring(key.length - 6)}`,
            status: (metric?.lastStatus) || "inactive",
            role: metric?.role || `Standard Rotating Key ${idx + 1}`,
            requests: metric?.requests || 0,
            errors: metric?.errors || 0,
            lastUsed: metric?.lastUsed ? new Date(metric.lastUsed).toISOString() : null,
            errorMessage: metric?.errorMessage
        };
    });

    // configKeys dışındaki özel agent anahtarlarını (multi-agent rollerini) listeye ekle
    metricsList.forEach((metric) => {
        const isStandard = aiKeys.some(k => k.key === metric.key && k.role.startsWith("Standard"));
        const metricId = `agent_${metric.role.replace(/\s+/g, "_").toLowerCase()}`;
        
        // Eğer bu metric agent tabanlıysa ve listede yoksa ekle
        if (metric.role.includes("Agent") || metric.role.includes("FREE") || metric.role.includes("Fallback")) {
            const alreadyExists = aiKeys.some(k => k.role === metric.role);
            if (!alreadyExists) {
                aiKeys.push({
                    index: aiKeys.length,
                    key: metric.key,
                    keyMasked: metric.key ? `${metric.key.substring(0, 8)}...${metric.key.substring(metric.key.length - 6)}` : "N/A",
                    status: metric.lastStatus || "inactive",
                    role: metric.role,
                    requests: metric.requests || 0,
                    errors: metric.errors || 0,
                    lastUsed: metric.lastUsed ? new Date(metric.lastUsed).toISOString() : null,
                    errorMessage: metric.errorMessage
                });
            }
        }
    });

    return {
        health: {
            status: (health.status as HealthSummary["status"]) || "unknown",
            timestamp: health.timestamp || new Date().toISOString(),
            message: health.message || "No health data",
            lastCheck: health.lastCheck ?? new Date().toISOString()
        },
        metrics,
        services: services.services || [],
        endpoints: metrics.topEndpoints || [],
        aiKeys
    };
}
