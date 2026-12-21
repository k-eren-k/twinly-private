"use server";

import prisma from "@/lib/db";
import { checkAdminAuth } from "./admin-auth";
import { unstable_cache } from "next/cache";

const getCachedAnalytics = unstable_cache(
    async () => {
        return getAdminAnalyticsInternal();
    },
    ["admin-analytics"],
    { revalidate: 60, tags: ["admin-analytics"] } // 1 minute cache for near real-time
);

export async function getAdminAnalytics() {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
        throw new Error("Unauthorized");
    }
    return getCachedAnalytics();
}

async function getAdminAnalyticsInternal() {
    const [
        totalUsers,
        totalEvents,
        countryData,
        deviceData,
        browserData,
        dailyEvents,
        topReferrers,
        eventTypes,
        recentEvents
    ] = await Promise.all([
        prisma.user.count(),
        prisma.analyticsEvent.count(),
        
        // Ülkelere göre dağılım
        prisma.analyticsEvent.groupBy({
            by: ['country'],
            _count: { _all: true },
            where: { country: { not: null } },
            orderBy: { _count: { country: 'desc' } },
            take: 10
        }),

        // Cihaz dağılımı
        prisma.analyticsEvent.groupBy({
            by: ['device'],
            _count: { _all: true },
            where: { device: { not: null } },
            orderBy: { _count: { device: 'desc' } }
        }),

        // Tarayıcı dağılımı
        prisma.analyticsEvent.groupBy({
            by: ['browser'],
            _count: { _all: true },
            where: { browser: { not: null } },
            orderBy: { _count: { browser: 'desc' } }
        }),

        // Son 30 günlük aktivite
        prisma.$queryRaw<any[]>`
            SELECT CAST("createdAt" AS DATE) as date, COUNT(*)::integer as count 
            FROM "AnalyticsEvent" 
            WHERE "createdAt" >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY CAST("createdAt" AS DATE)
            ORDER BY date ASC
        `,

        // En çok gelen yerler (Referrer)
        prisma.analyticsEvent.groupBy({
            by: ['referrer'],
            _count: { _all: true },
            where: { referrer: { not: null } },
            orderBy: { _count: { referrer: 'desc' } },
            take: 10
        }),

        // Etkileşim tipleri (Tıklamalar vb)
        prisma.analyticsEvent.groupBy({
            by: ['eventType'],
            _count: { _all: true },
            orderBy: { _count: { eventType: 'desc' } }
        }),

        // Son hareketler - Workaround: Fetch separately to avoid include error while server is locking prisma client
        prisma.analyticsEvent.findMany({
            take: 20,
            orderBy: { createdAt: 'desc' },
        })
    ]);

    // Fetch users for recent events to join in memory
    const userIds = [...new Set(recentEvents.map((e: { userId: string | null }) => e.userId).filter((id: string | null): id is string => !!id))];
    const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, username: true, name: true }
    });
    const userMap = Object.fromEntries(users.map((u: { id: string }) => [u.id, u]));

    // Serialize BigInt if any remained or from queryRaw result
    const formattedDailyEvents = (dailyEvents || []).map((day: any) => ({
        ...day,
        count: Number(day.count || 0)
    }));

    // Map eventType back to type for client compatibility
    const formattedEventTypes = eventTypes.map((e: any) => ({
        type: e.eventType,
        _count: { _all: Number(e._count._all || 0) }
    }));

    return {
        stats: {
            totalUsers,
            totalEvents: Number(totalEvents),
        },
        countryData: countryData.map((c: any) => ({ ...c, _count: { _all: Number(c._count._all) } })),
        deviceData: deviceData.map((d: any) => ({ ...d, _count: { _all: Number(d._count._all) } })),
        browserData: browserData.map((b: any) => ({ ...b, _count: { _all: Number(b._count._all) } })),
        dailyEvents: formattedDailyEvents,
        topReferrers: topReferrers.map((r: any) => ({ ...r, _count: { _all: Number(r._count._all) } })),
        eventTypes: formattedEventTypes,
        recentEvents: recentEvents.map((e: any) => ({
            ...e,
            user: (e.userId && userMap[e.userId]) || null,
            metadata: e.metadata ? JSON.parse(e.metadata) : {}
        }))
    };
}
