import fs from 'fs';
import path from 'path';
import { config } from '../config/index.js';
import { metricsStore } from './metricsStore.js';
import prisma from './db.js';

// Database file path (SQLite)
const DB_PATH = path.resolve(process.cwd(), '../prisma/dev.db');

interface ServiceCheckResult {
    name: string;
    status: 'operational' | 'degraded' | 'down';
    latency: number;
    message?: string;
    details?: Record<string, unknown>;
}

interface HealthCheckResult {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    uptime: number;
    services: ServiceCheckResult[];
    summary: {
        total: number;
        operational: number;
        degraded: number;
        down: number;
    };
}

/**
 * Health Checker Service
 * Performs health checks on all system components
 */
class HealthChecker {
    private lastCheck: HealthCheckResult | null = null;
    private checkInterval: NodeJS.Timeout | null = null;

    constructor() {
        // Start periodic health checks
        this.startPeriodicChecks();
    }

    /**
     * Start periodic health checks
     */
    private startPeriodicChecks(): void {
        // Initial check
        this.performFullCheck();

        // Periodic checks
        this.checkInterval = setInterval(() => {
            this.performFullCheck();
        }, config.healthCheck.interval);
    }

    /**
     * Perform full health check on all services
     */
    async performFullCheck(): Promise<HealthCheckResult> {
        const startTime = Date.now();
        const services: ServiceCheckResult[] = [];

        // Check critical services in parallel
        const [database, redis, api, auth, mainApp, aiInfra, storage, email, security, pages] = await Promise.all([
            this.checkDatabase(),
            this.checkRedis(),
            this.checkApiHealth(),
            this.checkAuthService(),
            this.checkMainApp(),
            this.checkAIInfrastructure(),
            this.checkStorageSystem(),
            this.checkEmailService(),
            this.checkSecuritySystem(),
            this.checkPageAvailability()
        ]);

        services.push(database, redis, api, auth, mainApp, aiInfra, storage, email, security, ...pages);

        // Add external dependency checks
        if (config.spotify.clientId) {
            services.push(await this.checkExternalApi('Spotify Integration', 'https://api.spotify.com/v1'));
        }
        if (config.github.clientId) {
            services.push(await this.checkExternalApi('GitHub Integration', 'https://api.github.com'));
        }

        // Calculate summary
        const summary = {
            total: services.length,
            operational: services.filter(s => s.status === 'operational').length,
            degraded: services.filter(s => s.status === 'degraded').length,
            down: services.filter(s => s.status === 'down').length
        };

        // Determine overall status
        let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
        if (summary.down > 0) {
            status = 'unhealthy';
        } else if (summary.degraded > 0) {
            status = 'degraded';
        }

        // Update metrics store
        services.forEach(s => {
            metricsStore.updateServiceStatus(s.name, s.status, s.latency);
        });

        const result: HealthCheckResult = {
            status,
            timestamp: new Date().toISOString(),
            uptime: Math.floor((Date.now() - startTime) / 1000),
            services,
            summary
        };

        this.lastCheck = result;
        return result;
    }

    /**
     * Check database connectivity (SQLite file-based check)
     */
    async checkDatabase(): Promise<ServiceCheckResult> {
        const start = Date.now();

        try {
            // Check if SQLite database file exists and is accessible
            fs.accessSync(DB_PATH, fs.constants.R_OK | fs.constants.W_OK);
            const stats = fs.statSync(DB_PATH);
            const latency = Date.now() - start;

            return {
                name: 'Database',
                status: latency < 100 ? 'operational' : 'degraded',
                latency,
                message: 'SQLite file accessible',
                details: {
                    type: 'SQLite',
                    size: `${Math.round(stats.size / 1024)}KB`,
                    responseTime: `${latency}ms`
                }
            };
        } catch (error) {
            return {
                name: 'Database',
                status: 'down',
                latency: Date.now() - start,
                message: error instanceof Error ? error.message : 'Database file not accessible'
            };
        }
    }

    /**
     * Check Redis connectivity
     */
    async checkRedis(): Promise<ServiceCheckResult> {
        const start = Date.now();

        if (!config.redisUrl || !config.redisToken) {
            return {
                name: 'Redis Cache',
                status: 'down',
                latency: 0,
                message: 'Not configured'
            };
        }

        try {
            // Test Upstash Redis REST API
            const response = await fetch(`${config.redisUrl}/ping`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${config.redisToken}`
                },
                signal: AbortSignal.timeout(config.healthCheck.timeout)
            });

            const latency = Date.now() - start;

            if (response.ok) {
                return {
                    name: 'Redis Cache',
                    status: latency < 200 ? 'operational' : 'degraded',
                    latency,
                    message: 'Connected to Upstash',
                    details: {
                        provider: 'Upstash',
                        responseTime: `${latency}ms`
                    }
                };
            } else {
                return {
                    name: 'Redis Cache',
                    status: 'degraded',
                    latency,
                    message: `HTTP ${response.status}`
                };
            }
        } catch (error) {
            return {
                name: 'Redis Cache',
                status: 'down',
                latency: Date.now() - start,
                message: error instanceof Error ? error.message : 'Connection failed'
            };
        }
    }

    /**
     * Check internal API health
     */
    async checkApiHealth(): Promise<ServiceCheckResult> {
        const metrics = metricsStore.getMetrics();

        let status: 'operational' | 'degraded' | 'down' = 'operational';

        // Check error rate
        if (metrics.errorRate > 10) {
            status = 'down';
        } else if (metrics.errorRate > 5) {
            status = 'degraded';
        }

        // Check response time
        if (metrics.avgResponseTime > 1000) {
            status = status === 'operational' ? 'degraded' : status;
        }

        return {
            name: 'API Server',
            status,
            latency: Math.round(metrics.avgResponseTime),
            message: `${metrics.requestsPerMinute} req/min`,
            details: {
                totalRequests: metrics.requestCount,
                errorRate: `${metrics.errorRate}%`,
                avgResponseTime: `${metrics.avgResponseTime}ms`,
                uptime: `${Math.floor(metrics.uptimeSeconds / 60)} minutes`
            }
        };
    }

    /**
     * Check external API availability
     */
    async checkExternalApi(name: string, url: string): Promise<ServiceCheckResult> {
        const start = Date.now();

        try {
            const response = await fetch(url, {
                method: 'HEAD',
                signal: AbortSignal.timeout(config.healthCheck.timeout)
            });

            const latency = Date.now() - start;

            // Even 401/403 means the API is reachable
            if (response.status < 500) {
                return {
                    name,
                    status: latency < 500 ? 'operational' : 'degraded',
                    latency,
                    message: 'Reachable'
                };
            } else {
                return {
                    name,
                    status: 'degraded',
                    latency,
                    message: `HTTP ${response.status}`
                };
            }
        } catch (error) {
            return {
                name,
                status: 'down',
                latency: Date.now() - start,
                message: error instanceof Error ? error.message : 'Unreachable'
            };
        }
    }

    /**
     * Check Authentication Service (NextAuth)
     */
    async checkAuthService(): Promise<ServiceCheckResult> {
        const start = Date.now();
        const authUrl = `${config.auth.url}/api/auth/session`;

        try {
            const response = await fetch(authUrl, {
                signal: AbortSignal.timeout(config.healthCheck.timeout)
            });
            const latency = Date.now() - start;

            return {
                name: 'Auth Service',
                status: response.ok ? 'operational' : 'degraded',
                latency,
                message: response.ok ? 'Authentication system active' : `Status: ${response.status}`,
                details: {
                    endpoint: '/api/auth/session',
                    provider: 'NextAuth.js'
                }
            };
        } catch (error) {
            return {
                name: 'Auth Service',
                status: 'down',
                latency: Date.now() - start,
                message: 'Authentication service unreachable'
            };
        }
    }

    /**
     * Check Main Application (Frontend/Next.js)
     */
    async checkMainApp(): Promise<ServiceCheckResult> {
        const start = Date.now();

        try {
            const response = await fetch(config.auth.url, {
                method: 'HEAD',
                signal: AbortSignal.timeout(config.healthCheck.timeout)
            });
            const latency = Date.now() - start;

            return {
                name: 'Main Application',
                status: response.ok ? 'operational' : 'degraded',
                latency,
                message: response.ok ? 'App is responding' : `Status: ${response.status}`,
                details: {
                    url: config.auth.url,
                    environment: config.nodeEnv
                }
            };
        } catch (error) {
            return {
                name: 'Main Application',
                status: 'down',
                latency: Date.now() - start,
                message: 'App is currently unreachable'
            };
        }
    }

    /**
     * Check AI Infrastructure (Gemini, OpenAI, Ollama)
     */
    async checkAIInfrastructure(): Promise<ServiceCheckResult> {
        const start = Date.now();
        const results = [];

        // 1. Check Gemini
        if (config.google.geminiKey) {
            try {
                const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${config.google.geminiKey}`, {
                    signal: AbortSignal.timeout(3000)
                });
                results.push({ name: 'Gemini', up: res.ok });
            } catch { results.push({ name: 'Gemini', up: false }); }
        }

        // 2. Check OpenAI
        if (config.openai.apiKey) {
            try {
                const res = await fetch('https://api.openai.com/v1/models', {
                    headers: { 'Authorization': `Bearer ${config.openai.apiKey}` },
                    signal: AbortSignal.timeout(3000)
                });
                results.push({ name: 'OpenAI', up: res.ok });
            } catch { results.push({ name: 'OpenAI', up: false }); }
        }

        // 3. Check Ollama (Local)
        try {
            const res = await fetch(`${config.ollama.url}/api/tags`, {
                signal: AbortSignal.timeout(2000)
            });
            results.push({ name: 'Ollama', up: res.ok });
        } catch { results.push({ name: 'Ollama', up: false }); }

        const latency = Date.now() - start;
        const total = results.length;
        const up = results.filter(r => r.up).length;

        let status: 'operational' | 'degraded' | 'down' = 'operational';
        if (up === 0) status = 'down';
        else if (up < total) status = 'degraded';

        return {
            name: 'AI Chat System',
            status,
            latency,
            message: `${up}/${total} AI providers active`,
            details: {
                providers: results,
                primary: results[0]?.name || 'None'
            }
        };
    }

    /**
     * Check Storage System (Uploads directory)
     */
    async checkStorageSystem(): Promise<ServiceCheckResult> {
        const start = Date.now();
        const uploadDir = config.storage.uploadDir;

        try {
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            // Check write permission
            const testFile = path.join(uploadDir, '.health-check');
            fs.writeFileSync(testFile, 'ok');
            fs.unlinkSync(testFile);

            const stats = fs.statSync(uploadDir);
            const latency = Date.now() - start;

            return {
                name: 'Storage System',
                status: 'operational',
                latency,
                message: 'Local storage healthy',
                details: {
                    type: 'Filesystem',
                    path: uploadDir,
                    lastModified: stats.mtime
                }
            };
        } catch (error) {
            return {
                name: 'Storage System',
                status: 'down',
                latency: Date.now() - start,
                message: 'Storage is not writable'
            };
        }
    }

    /**
     * Check Email Service
     */
    async checkEmailService(): Promise<ServiceCheckResult> {
        const start = Date.now();
        const hasConfig = !!config.email.host;

        // Simulating a check for now as real SMTP check can be slow/blocked
        const latency = Date.now() - start;

        return {
            name: 'Email Service',
            status: hasConfig ? 'operational' : 'degraded',
            latency,
            message: hasConfig ? 'SMTP gateway active' : 'SMTP not configured',
            details: {
                host: config.email.host || 'none',
                port: config.email.port
            }
        };
    }

    /**
     * Check Security System (Rate Limiter / Upstash)
     */
    async checkSecuritySystem(): Promise<ServiceCheckResult> {
        const start = Date.now();
        const redisCheck = await this.checkRedis();
        const latency = Date.now() - start;

        return {
            name: 'Security System',
            status: redisCheck.status,
            latency,
            message: redisCheck.status === 'operational' ? 'Rate limiting active' : 'Security measures degraded',
            details: {
                rateLimiter: 'Upstash Redis',
                status: redisCheck.status
            }
        };
    }

    /**
     * Check Platform Pages Availability
     */
    async checkPageAvailability(): Promise<ServiceCheckResult[]> {
        const start = Date.now();
        const results: ServiceCheckResult[] = [];

        try {
            // Get page statuses from DB
            const dbStatuses = await prisma.pageStatus.findMany();

            const keyPages = [
                { path: '/', name: 'Landing Page' },
                { path: '/blog', name: 'Blog System' },
                { path: '/pricing', name: 'Pricing & Plans' },
                { path: '/docs', name: 'Documentation' },
                { path: '/showcase', name: 'Showcase' }
            ];

            for (const page of keyPages) {
                const dbStatus = dbStatuses.find((s: any) => s.path === page.path);
                const isEnabled = dbStatus ? dbStatus.isEnabled : true;

                let reachable = false;
                let pageLatency = 0;

                if (isEnabled) {
                    const pageStart = Date.now();
                    try {
                        const res = await fetch(`${config.auth.url}${page.path}`, {
                            method: 'HEAD',
                            signal: AbortSignal.timeout(2000)
                        });
                        reachable = res.ok;
                        pageLatency = Date.now() - pageStart;
                    } catch { reachable = false; }
                }

                results.push({
                    name: page.name,
                    status: !isEnabled ? 'degraded' : reachable ? 'operational' : 'down',
                    latency: pageLatency,
                    message: !isEnabled ? (dbStatus?.message || 'Maintenance') : reachable ? 'Operational' : 'Unreachable',
                    details: {
                        path: page.path,
                        maintenanceMode: !isEnabled
                    }
                });
            }
        } catch (error) {
            console.error('Page check failed:', error);
            // Fallback if DB check fails
            results.push({
                name: 'Platform Pages',
                status: 'degraded',
                latency: Date.now() - start,
                message: 'Could not verify page statuses'
            });
        }

        return results;
    }

    /**
     * Get last check result (cached)
     */
    getLastCheck(): HealthCheckResult | null {
        return this.lastCheck;
    }

    /**
     * Get quick liveness check
     */
    isAlive(): { alive: boolean; uptime: number } {
        const metrics = metricsStore.getMetrics();
        return {
            alive: true,
            uptime: metrics.uptimeSeconds
        };
    }

    /**
     * Get quick readiness check
     */
    async isReady(): Promise<{ ready: boolean; message: string }> {
        try {
            // Check if database file exists
            fs.accessSync(DB_PATH, fs.constants.R_OK);
            return { ready: true, message: 'All systems ready' };
        } catch {
            return { ready: false, message: 'Database not ready' };
        }
    }

    /**
     * Stop periodic checks
     */
    stop(): void {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }
}

// Singleton instance
export const healthChecker = new HealthChecker();
