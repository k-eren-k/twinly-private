import { Router, Request, Response } from 'express';
import { healthChecker } from '../services/healthChecker.js';
import { metricsStore } from '../services/metricsStore.js';

const router = Router();

/**
 * GET /api/health
 * Quick overall health check
 */
router.get('/', async (_req: Request, res: Response) => {
    const check = healthChecker.getLastCheck();

    if (!check) {
        // If no check has been performed yet, do one now
        const result = await healthChecker.performFullCheck();
        return res.json({
            status: result.status,
            timestamp: result.timestamp,
            message: result.status === 'healthy' ? 'All systems operational' : 'Some services have issues'
        });
    }

    res.json({
        status: check.status,
        timestamp: check.timestamp,
        message: check.status === 'healthy' ? 'All systems operational' : 'Some services have issues',
        lastCheck: new Date(check.timestamp).toISOString()
    });
});

/**
 * GET /api/health/live
 * Kubernetes liveness probe - is the server alive?
 */
router.get('/live', (_req: Request, res: Response) => {
    const { alive, uptime } = healthChecker.isAlive();
    res.status(alive ? 200 : 503).json({
        alive,
        uptime: `${uptime} seconds`
    });
});

/**
 * GET /api/health/ready
 * Kubernetes readiness probe - is the server ready to accept traffic?
 */
router.get('/ready', async (_req: Request, res: Response) => {
    const { ready, message } = await healthChecker.isReady();
    res.status(ready ? 200 : 503).json({ ready, message });
});

/**
 * GET /api/health/detailed
 * Detailed health check with all service statuses
 */
router.get('/detailed', async (_req: Request, res: Response) => {
    const result = await healthChecker.performFullCheck();

    res.json({
        status: result.status,
        timestamp: result.timestamp,
        summary: result.summary,
        services: result.services.map(s => ({
            name: s.name,
            status: s.status,
            latency: `${s.latency}ms`,
            message: s.message,
            details: s.details
        }))
    });
});

/**
 * GET /api/health/metrics
 * Performance metrics and statistics
 */
router.get('/metrics', (_req: Request, res: Response) => {
    const metrics = metricsStore.getMetrics();
    const serviceStatuses = metricsStore.getServiceStatuses();
    const endpointStats = metricsStore.getEndpointStats().slice(0, 10);

    res.json({
        timestamp: new Date().toISOString(),
        uptime: {
            seconds: metrics.uptimeSeconds,
            formatted: formatUptime(metrics.uptimeSeconds)
        },
        requests: {
            total: metrics.requestCount,
            perMinute: metrics.requestsPerMinute,
            errors: metrics.errorCount,
            errorRate: `${metrics.errorRate}%`
        },
        responseTime: {
            average: `${metrics.avgResponseTime}ms`,
            p50: `${metrics.p50}ms`,
            p95: `${metrics.p95}ms`,
            p99: `${metrics.p99}ms`
        },
        services: serviceStatuses.map(s => ({
            name: s.name,
            status: s.status,
            latency: `${s.latency}ms`,
            uptime: `${s.uptimePercent.toFixed(2)}%`,
            lastCheck: new Date(s.lastCheck).toISOString()
        })),
        topEndpoints: endpointStats
    });
});

/**
 * GET /api/health/history
 * Response time history for charts
 */
router.get('/history', (req: Request, res: Response) => {
    const minutes = parseInt(req.query.minutes as string) || 60;
    const history = metricsStore.getResponseTimeHistory(Math.min(minutes, 1440)); // Max 24 hours
    const serviceStatuses = metricsStore.getServiceStatuses();

    res.json({
        timestamp: new Date().toISOString(),
        period: `${minutes} minutes`,
        responseTimeHistory: history,
        serviceUptimeHistory: serviceStatuses.map(s => ({
            name: s.name,
            uptimePercent: s.uptimePercent,
            recentChecks: s.history.slice(-20).map(h => ({
                timestamp: new Date(h.timestamp).toISOString(),
                status: h.status
            }))
        }))
    });
});

/**
 * GET /api/health/services
 * Get all monitored services status
 */
router.get('/services', (_req: Request, res: Response) => {
    const serviceStatuses = metricsStore.getServiceStatuses();
    const check = healthChecker.getLastCheck();

    // Combine metrics store data with last health check
    const services = check?.services.map(s => {
        const stored = serviceStatuses.find(ss => ss.name === s.name);
        return {
            name: s.name,
            status: s.status,
            latency: s.latency,
            message: s.message,
            uptime: stored?.uptimePercent?.toFixed(2) + '%' || '100%',
            lastCheck: new Date().toISOString(),
            // Mini chart data (last 20 checks)
            uptimeChart: stored?.history?.slice(-20).map(h => ({
                time: h.timestamp,
                up: h.status === 'up'
            })) || []
        };
    }) || [];

    res.json({
        timestamp: new Date().toISOString(),
        overallStatus: check?.status || 'unknown',
        services
    });
});

/**
 * Format uptime in human readable format
 */
function formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m ${seconds % 60}s`;
}

export default router;
