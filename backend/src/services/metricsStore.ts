/**
 * In-memory metrics store for API performance tracking
 * Stores request metrics, calculates percentiles, and tracks uptime
 */

interface RequestMetric {
    endpoint: string;
    method: string;
    statusCode: number;
    responseTime: number;
    timestamp: number;
}

interface ServiceStatus {
    name: string;
    status: 'operational' | 'degraded' | 'down';
    latency: number;
    lastCheck: number;
    uptimePercent: number;
    history: { timestamp: number; status: 'up' | 'down' }[];
}

interface MetricsSnapshot {
    requestCount: number;
    errorCount: number;
    avgResponseTime: number;
    requestsPerMinute: number;
    errorRate: number;
    p50: number;
    p95: number;
    p99: number;
    uptimeSeconds: number;
}

class MetricsStore {
    private requests: RequestMetric[] = [];
    private requestCount: number = 0;
    private errorCount: number = 0;
    private startTime: number = Date.now();
    private services: Map<string, ServiceStatus> = new Map();
    private maxMetrics: number = 10000; // Max stored metrics
    private retentionMs: number = 24 * 60 * 60 * 1000; // 24 hours

    constructor() {
        // Cleanup old metrics every 5 minutes
        setInterval(() => this.cleanup(), 5 * 60 * 1000);
    }

    /**
     * Record a new request metric
     */
    recordRequest(metric: RequestMetric): void {
        this.requests.push(metric);

        // Trim if too many metrics
        if (this.requests.length > this.maxMetrics) {
            this.requests = this.requests.slice(-this.maxMetrics / 2);
        }
    }

    /**
     * Increment total request count
     */
    incrementRequestCount(): void {
        this.requestCount++;
    }

    /**
     * Increment error count
     */
    incrementErrorCount(): void {
        this.errorCount++;
    }

    /**
     * Update service status
     */
    updateServiceStatus(
        name: string,
        status: 'operational' | 'degraded' | 'down',
        latency: number
    ): void {
        const now = Date.now();
        const existing = this.services.get(name);

        const history = existing?.history || [];
        history.push({
            timestamp: now,
            status: status === 'down' ? 'down' : 'up'
        });

        // Keep only last 24 hours of history
        const cutoff = now - this.retentionMs;
        const filteredHistory = history.filter(h => h.timestamp > cutoff);

        // Calculate uptime percentage
        const upCount = filteredHistory.filter(h => h.status === 'up').length;
        const uptimePercent = filteredHistory.length > 0
            ? (upCount / filteredHistory.length) * 100
            : 100;

        this.services.set(name, {
            name,
            status,
            latency,
            lastCheck: now,
            uptimePercent,
            history: filteredHistory.slice(-100) // Keep last 100 checks
        });
    }

    /**
     * Get all service statuses
     */
    getServiceStatuses(): ServiceStatus[] {
        return Array.from(this.services.values());
    }

    /**
     * Get metrics snapshot
     */
    getMetrics(): MetricsSnapshot {
        const now = Date.now();
        const oneMinuteAgo = now - 60 * 1000;
        const recentRequests = this.requests.filter(r => r.timestamp > oneMinuteAgo);

        // Calculate response times
        const responseTimes = this.requests
            .slice(-1000)
            .map(r => r.responseTime)
            .sort((a, b) => a - b);

        const avgResponseTime = responseTimes.length > 0
            ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
            : 0;

        const p50 = this.getPercentile(responseTimes, 50);
        const p95 = this.getPercentile(responseTimes, 95);
        const p99 = this.getPercentile(responseTimes, 99);

        return {
            requestCount: this.requestCount,
            errorCount: this.errorCount,
            avgResponseTime: Math.round(avgResponseTime * 100) / 100,
            requestsPerMinute: recentRequests.length,
            errorRate: this.requestCount > 0
                ? Math.round((this.errorCount / this.requestCount) * 10000) / 100
                : 0,
            p50,
            p95,
            p99,
            uptimeSeconds: Math.floor((now - this.startTime) / 1000)
        };
    }

    /**
     * Get response time history for charts
     */
    getResponseTimeHistory(minutes: number = 60): { timestamp: number; avgTime: number }[] {
        const now = Date.now();
        const cutoff = now - minutes * 60 * 1000;
        const filtered = this.requests.filter(r => r.timestamp > cutoff);

        // Group by minute
        const grouped = new Map<number, number[]>();
        filtered.forEach(r => {
            const minute = Math.floor(r.timestamp / 60000) * 60000;
            const existing = grouped.get(minute) || [];
            existing.push(r.responseTime);
            grouped.set(minute, existing);
        });

        return Array.from(grouped.entries())
            .map(([timestamp, times]) => ({
                timestamp,
                avgTime: Math.round(times.reduce((a, b) => a + b, 0) / times.length)
            }))
            .sort((a, b) => a.timestamp - b.timestamp);
    }

    /**
     * Get endpoint breakdown
     */
    getEndpointStats(): { endpoint: string; count: number; avgTime: number }[] {
        const stats = new Map<string, { count: number; totalTime: number }>();

        this.requests.forEach(r => {
            const key = `${r.method} ${r.endpoint}`;
            const existing = stats.get(key) || { count: 0, totalTime: 0 };
            existing.count++;
            existing.totalTime += r.responseTime;
            stats.set(key, existing);
        });

        return Array.from(stats.entries())
            .map(([endpoint, { count, totalTime }]) => ({
                endpoint,
                count,
                avgTime: Math.round(totalTime / count)
            }))
            .sort((a, b) => b.count - a.count);
    }

    /**
     * Calculate percentile
     */
    private getPercentile(sortedArr: number[], percentile: number): number {
        if (sortedArr.length === 0) return 0;
        const index = Math.ceil((percentile / 100) * sortedArr.length) - 1;
        return sortedArr[Math.max(0, index)];
    }

    /**
     * Cleanup old metrics
     */
    private cleanup(): void {
        const cutoff = Date.now() - this.retentionMs;
        this.requests = this.requests.filter(r => r.timestamp > cutoff);
    }

    /**
     * Reset all metrics (for testing)
     */
    reset(): void {
        this.requests = [];
        this.requestCount = 0;
        this.errorCount = 0;
        this.startTime = Date.now();
        this.services.clear();
    }
}

// Singleton instance
export const metricsStore = new MetricsStore();
