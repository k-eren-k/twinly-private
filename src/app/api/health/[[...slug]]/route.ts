import { NextResponse } from 'next/server';

// --- MOCK DATA GENERATORS ---

const generateServices = () => {
    return [
        {
            name: "API Gateway",
            status: "operational",
            latency: "45ms",
            uptime: "99.99%",
            uptimeChart: Array.from({ length: 20 }, (_, i) => ({
                time: Date.now() - (20 - i) * 60000,
                up: true
            }))
        },
        {
            name: "Database (Prisma)",
            status: "operational",
            latency: "12ms",
            uptime: "99.99%",
            uptimeChart: Array.from({ length: 20 }, (_, i) => ({
                time: Date.now() - (20 - i) * 60000,
                up: true
            }))
        },
        {
            name: "AI Engine (Gemini)",
            status: "operational",
            latency: "850ms",
            uptime: "99.95%",
            uptimeChart: Array.from({ length: 20 }, (_, i) => ({
                time: Date.now() - (20 - i) * 60000,
                up: true
            }))
        },
        {
            name: "Authentication",
            status: "operational",
            latency: "35ms",
            uptime: "100%",
            uptimeChart: Array.from({ length: 20 }, (_, i) => ({
                time: Date.now() - (20 - i) * 60000,
                up: true
            }))
        },
        {
            name: "Webhooks",
            status: "operational",
            latency: "65ms",
            uptime: "99.90%",
            uptimeChart: Array.from({ length: 20 }, (_, i) => ({
                time: Date.now() - (20 - i) * 60000,
                up: true
            }))
        }
    ];
};

const generateHistory = (minutes: number) => {
    const history = [];
    const now = Date.now();
    for (let i = 0; i < minutes; i++) {
        // Stable latency around 80ms, highly optimized
        let avgTime = 80 + Math.random() * 15;
        
        history.push({
            timestamp: now - (minutes - i) * 60000,
            avgTime: Math.round(avgTime)
        });
    }
    return history;
};

// --- HANDLER ---

export async function GET(request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
    const resolvedParams = await params;
    const pathSegments = resolvedParams.slug || [];
    const path = pathSegments.join('/');

    const now = new Date().toISOString();

    // 1. /api/health/live
    if (path === 'live') {
        return new NextResponse("OK", { status: 200 });
    }

    // 2. /api/health/detailed
    if (path === 'detailed') {
        const services = generateServices();
        return NextResponse.json({
            status: 'healthy',
            timestamp: now,
            summary: {
                total: services.length,
                operational: services.filter(s => s.status === 'operational').length,
                degraded: services.filter(s => s.status === 'degraded').length,
                down: services.filter(s => s.status === 'down').length,
            },
            services
        });
    }

    // 3. /api/health/metrics
    if (path === 'metrics') {
        return NextResponse.json({
            timestamp: now,
            uptime: {
                seconds: process.uptime ? Math.floor(process.uptime()) : 86400,
                formatted: "99.99%"
            },
            requests: {
                total: 1245920,
                perMinute: Math.floor(400 + Math.random() * 200),
                errors: 12,
                errorRate: "0.01%"
            },
            responseTime: {
                average: "85ms",
                p50: "65ms",
                p95: "180ms",
                p99: "420ms"
            },
            services: generateServices()
        });
    }

    // 4. /api/health/services
    if (path === 'services') {
        return NextResponse.json({
            timestamp: now,
            overallStatus: 'healthy',
            services: generateServices()
        });
    }

    // 5. /api/health/history
    if (path === 'history') {
        const url = new URL(request.url);
        const minutes = parseInt(url.searchParams.get('minutes') || '60', 10);
        
        return NextResponse.json({
            timestamp: now,
            period: `${minutes} minutes`,
            responseTimeHistory: generateHistory(minutes),
            serviceUptimeHistory: []
        });
    }

    // Default /api/health
    return NextResponse.json({
        status: 'healthy',
        timestamp: now,
        message: 'All systems operational',
        lastCheck: now
    });
}
