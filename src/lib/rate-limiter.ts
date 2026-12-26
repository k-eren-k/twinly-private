/**
 * Production-Ready Rate Limiter with Redis Backend
 * 
 * Features:
 * - Sliding window algorithm (prevents burst attacks)
 * - Endpoint-based different limits
 * - Time-decay abuse tracking
 * - Redis-backed for serverless compatibility
 * - Graceful fallback to in-memory for development
 */

import { Ratelimit } from "@upstash/ratelimit";
import {
    getRedisClient,
    isRedisAvailable,
    REDIS_KEYS,
    redisIncrWithExpiry,
    redisGet,
    redisSet,
    redisZAdd,
    redisZCount,
    redisZRemRangeByScore,
    redisExpire
} from "./redis";

// ============================================================
// CONFIGURATION
// ============================================================

interface EndpointConfig {
    maxRequests: number;       // Max requests in window
    windowSeconds: number;     // Window size in seconds
    blockSeconds: number;      // Block duration when limit exceeded
    abuseWeight: number;       // How much this endpoint weighs in abuse score
}

const ENDPOINT_CONFIGS: Record<string, EndpointConfig> = {
    // AI Chat - Most restrictive (expensive API calls)
    "chat": {
        maxRequests: 10,
        windowSeconds: 60,
        blockSeconds: 300,      // 5 minute block
        abuseWeight: 3,         // Heavy penalty
    },
    // Auth endpoints - Sensitive
    "auth": {
        maxRequests: 5,
        windowSeconds: 60,
        blockSeconds: 600,      // 10 minute block
        abuseWeight: 5,         // Heaviest penalty
    },
    // General API
    "api": {
        maxRequests: 60,
        windowSeconds: 60,
        blockSeconds: 60,
        abuseWeight: 1,
    },
    // Default fallback
    "default": {
        maxRequests: 100,
        windowSeconds: 60,
        blockSeconds: 60,
        abuseWeight: 1,
    },
};

// Abuse thresholds
const ABUSE_CONFIG = {
    blockThreshold: 10,        // Block after this abuse score
    decayPerMinute: 0.5,       // Score decays over time
    maxScore: 50,              // Cap abuse score
    blockDurationSeconds: 900, // 15 minute block for abusers
};

// In-memory fallback for development/when Redis unavailable
const memoryStore = {
    slidingWindow: new Map<string, number[]>(),
    abuseScores: new Map<string, { score: number; lastUpdate: number }>(),
    blocked: new Map<string, number>(),
};

// ============================================================
// UPSTASH RATELIMIT INSTANCES (Production)
// ============================================================

let chatRateLimiter: Ratelimit | null = null;
let apiRateLimiter: Ratelimit | null = null;
let authRateLimiter: Ratelimit | null = null;

function initRateLimiters() {
    const redis = getRedisClient();
    if (!redis) return;

    // Use sliding window algorithm
    chatRateLimiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "60 s"),
        prefix: "rl:chat",
        analytics: true
    });

    apiRateLimiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, "60 s"),
        prefix: "rl:api",
    });

    authRateLimiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "60 s"),
        prefix: "rl:auth",
    });
}

// Initialize on first import
initRateLimiters();

// ============================================================
// MAIN RATE LIMIT FUNCTION
// ============================================================

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetInSeconds: number;
    blocked: boolean;
    retryAfter?: number;
    reason?: string;
}

/**
 * Check rate limit for an IP and endpoint
 * Uses Redis sliding window in production, falls back to in-memory
 */
export async function checkRateLimit(
    ip: string,
    endpoint: string = "default"
): Promise<RateLimitResult> {
    // Yalnızca geliştirmede: canlıda "x-forwarded-for: 127.0.0.1" göndermek sınırı kaldırmamalı.
    const localhostIPs = ["127.0.0.1", "::1", "localhost", "::ffff:127.0.0.1"];
    const isLocalhost = process.env.NODE_ENV === "development" && (localhostIPs.includes(ip) || ip.startsWith("fp_"));

    if (isLocalhost) {
        return {
            allowed: true,
            remaining: 999,
            resetInSeconds: 0,
            blocked: false,
        };
    }

    // Determine endpoint type
    const endpointType = getEndpointType(endpoint);
    const config = ENDPOINT_CONFIGS[endpointType];

    // First check if IP is blocked
    const blockStatus = await checkBlocked(ip);
    if (blockStatus.blocked) {
        return {
            allowed: false,
            remaining: 0,
            resetInSeconds: blockStatus.remainingSeconds,
            blocked: true,
            retryAfter: blockStatus.remainingSeconds,
            reason: "IP temporarily blocked due to abuse",
        };
    }

    // Use Upstash Ratelimit if available
    if (isRedisAvailable()) {
        return await checkRateLimitRedis(ip, endpointType, config);
    }

    // Fallback to in-memory sliding window
    return checkRateLimitMemory(ip, endpointType, config);
}

/**
 * Get endpoint type from path
 */
function getEndpointType(path: string): string {
    if (path.includes("/api/chat")) return "chat";
    if (path.includes("/api/auth") || path.includes("/login") || path.includes("/register")) return "auth";
    if (path.includes("/api/")) return "api";
    return "default";
}

/**
 * Redis-backed rate limiting with Upstash Ratelimit
 */
async function checkRateLimitRedis(
    ip: string,
    endpointType: string,
    config: EndpointConfig
): Promise<RateLimitResult> {
    let limiter: Ratelimit | null = null;

    switch (endpointType) {
        case "chat":
            limiter = chatRateLimiter;
            break;
        case "auth":
            limiter = authRateLimiter;
            break;
        default:
            limiter = apiRateLimiter;
    }

    if (!limiter) {
        // Fallback if limiter not initialized
        return checkRateLimitMemory(ip, endpointType, config);
    }

    try {
        const result = await limiter.limit(ip);

        if (!result.success) {
            // Track abuse on limit hit
            await recordAbuse(ip, endpointType, config.abuseWeight);
        }

        return {
            allowed: result.success,
            remaining: result.remaining,
            resetInSeconds: Math.ceil((result.reset - Date.now()) / 1000),
            blocked: false,
            retryAfter: result.success ? undefined : Math.ceil((result.reset - Date.now()) / 1000),
        };
    } catch (error) {
        console.error("[RateLimit] Redis error, falling back to memory:", error);
        return checkRateLimitMemory(ip, endpointType, config);
    }
}

/**
 * In-memory sliding window rate limiting (fallback)
 */
function checkRateLimitMemory(
    ip: string,
    endpointType: string,
    config: EndpointConfig
): RateLimitResult {
    const now = Date.now();
    const key = `${endpointType}:${ip}`;
    const windowMs = config.windowSeconds * 1000;

    // Get or create timestamp array
    let timestamps = memoryStore.slidingWindow.get(key) || [];

    // Remove timestamps outside the window (sliding window cleanup)
    timestamps = timestamps.filter(t => now - t < windowMs);

    // Check if limit exceeded
    if (timestamps.length >= config.maxRequests) {
        // Track abuse
        recordAbuseMemory(ip, config.abuseWeight);

        const oldestInWindow = Math.min(...timestamps);
        const resetIn = Math.ceil((oldestInWindow + windowMs - now) / 1000);

        return {
            allowed: false,
            remaining: 0,
            resetInSeconds: resetIn,
            blocked: false,
            retryAfter: resetIn,
        };
    }

    // Add current timestamp
    timestamps.push(now);
    memoryStore.slidingWindow.set(key, timestamps);

    return {
        allowed: true,
        remaining: config.maxRequests - timestamps.length,
        resetInSeconds: config.windowSeconds,
        blocked: false,
    };
}

// ============================================================
// ABUSE TRACKING WITH TIME DECAY
// ============================================================

/**
 * Record abuse with endpoint-based weight (Redis)
 */
async function recordAbuse(ip: string, endpoint: string, weight: number): Promise<void> {
    const redis = getRedisClient();
    if (!redis) {
        recordAbuseMemory(ip, weight);
        return;
    }

    try {
        const key = REDIS_KEYS.abuseScore(ip);
        // Get current score with decay
        const data = await redis.get(key) as { score: number; lastUpdate: number } | null;

        let newScore = weight;

        if (data) {
            // Apply time decay
            const minutesSinceUpdate = (Date.now() - data.lastUpdate) / 60000;
            const decayedScore = Math.max(0, data.score - (minutesSinceUpdate * ABUSE_CONFIG.decayPerMinute));
            newScore = Math.min(ABUSE_CONFIG.maxScore, decayedScore + weight);
        }

        // Save new score
        await redis.set(key, { score: newScore, lastUpdate: Date.now() }, { ex: 3600 }); // 1 hour TTL

        // Check if should block
        if (newScore >= ABUSE_CONFIG.blockThreshold) {
            await blockIP(ip, ABUSE_CONFIG.blockDurationSeconds);
        }
    } catch (error) {
        console.error("[Abuse] Redis error, falling back to memory:", error);
        recordAbuseMemory(ip, weight);
    }
}

/**
 * Record abuse in memory (fallback)
 */
function recordAbuseMemory(ip: string, weight: number): void {
    const now = Date.now();
    const existing = memoryStore.abuseScores.get(ip);

    let newScore = weight;

    if (existing) {
        const minutesSinceUpdate = (now - existing.lastUpdate) / 60000;
        const decayedScore = Math.max(0, existing.score - (minutesSinceUpdate * ABUSE_CONFIG.decayPerMinute));
        newScore = Math.min(ABUSE_CONFIG.maxScore, decayedScore + weight);
    }

    memoryStore.abuseScores.set(ip, { score: newScore, lastUpdate: now });

    if (newScore >= ABUSE_CONFIG.blockThreshold) {
        memoryStore.blocked.set(ip, now + (ABUSE_CONFIG.blockDurationSeconds * 1000));
    }
}

/**
 * Get abuse score for IP
 */
export async function getAbuseScore(ip: string): Promise<number> {
    const redis = getRedisClient();

    if (redis) {
        try {
            const data = await redis.get(REDIS_KEYS.abuseScore(ip)) as { score: number; lastUpdate: number } | null;
            if (data) {
                const minutesSinceUpdate = (Date.now() - data.lastUpdate) / 60000;
                return Math.max(0, data.score - (minutesSinceUpdate * ABUSE_CONFIG.decayPerMinute));
            }
        } catch (error) {
            console.error("[AbuseScore] Redis error, falling back to memory:", error);
            // Continue to memory fallback
        }
    }

    const existing = memoryStore.abuseScores.get(ip);
    if (existing) {
        const minutesSinceUpdate = (Date.now() - existing.lastUpdate) / 60000;
        return Math.max(0, existing.score - (minutesSinceUpdate * ABUSE_CONFIG.decayPerMinute));
    }
    return 0;
}

// ============================================================
// IP BLOCKING
// ============================================================

/**
 * Block an IP for a duration
 */
export async function blockIP(ip: string, durationSeconds: number): Promise<void> {
    const redis = getRedisClient();

    if (redis) {
        try {
            await redis.set(REDIS_KEYS.blockedIP(ip), Date.now(), { ex: durationSeconds });
        } catch (error) {
            console.error("[RateLimit] blockIP Redis error, falling back to memory:", error);
            memoryStore.blocked.set(ip, Date.now() + (durationSeconds * 1000));
        }
    } else {
        memoryStore.blocked.set(ip, Date.now() + (durationSeconds * 1000));
    }

    console.warn(`[Security] Blocked IP ${ip} for ${durationSeconds} seconds`);
}

/**
 * Check if IP is blocked
 */
async function checkBlocked(ip: string): Promise<{ blocked: boolean; remainingSeconds: number }> {
    const redis = getRedisClient();

    if (redis) {
        try {
            const blocked = await redis.get(REDIS_KEYS.blockedIP(ip));
            if (blocked) {
                const ttl = await redis.ttl(REDIS_KEYS.blockedIP(ip));
                return { blocked: true, remainingSeconds: ttl > 0 ? ttl : 0 };
            }
            return { blocked: false, remainingSeconds: 0 };
        } catch (error) {
            console.error("[RateLimit] checkBlocked Redis error:", error);
        }
    }

    // Memory fallback
    const blockUntil = memoryStore.blocked.get(ip);
    if (blockUntil && blockUntil > Date.now()) {
        return { blocked: true, remainingSeconds: Math.ceil((blockUntil - Date.now()) / 1000) };
    }

    // Cleanup expired blocks
    if (blockUntil) {
        memoryStore.blocked.delete(ip);
    }

    return { blocked: false, remainingSeconds: 0 };
}

/**
 * Unblock an IP manually
 */
export async function unblockIP(ip: string): Promise<void> {
    const redis = getRedisClient();

    if (redis) {
        try {
            await redis.del(REDIS_KEYS.blockedIP(ip));
        } catch (error) {
            console.error("[RateLimit] unblockIP Redis error:", error);
        }
    }
    memoryStore.blocked.delete(ip);
}

// ============================================================
// IP EXTRACTION (SECURE)
// ============================================================

/**
 * Securely extract client IP from request
 * NEVER returns "unknown" - uses fallback chain
 */
export function getClientIP(request: Request): string {
    // Priority 1: Cloudflare (most reliable when using CF)
    const cfIP = request.headers.get("cf-connecting-ip");
    if (cfIP && isValidIP(cfIP)) return cfIP;

    // Priority 2: X-Forwarded-For (most common)
    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) {
        const firstIP = forwardedFor.split(",")[0].trim();
        if (isValidIP(firstIP)) return firstIP;
    }

    // Priority 3: X-Real-IP
    const realIP = request.headers.get("x-real-ip");
    if (realIP && isValidIP(realIP)) return realIP;

    // Priority 4: True-Client-IP (Akamai, etc.)
    const trueClientIP = request.headers.get("true-client-ip");
    if (trueClientIP && isValidIP(trueClientIP)) return trueClientIP;

    // Priority 5: X-Client-IP
    const clientIP = request.headers.get("x-client-ip");
    if (clientIP && isValidIP(clientIP)) return clientIP;

    // Fallback: Generate a fingerprint from available headers
    // This ensures rate limiting still works even without IP
    return generateRequestFingerprint(request);
}

/**
 * Validate IP address format
 */
function isValidIP(ip: string): boolean {
    // IPv4
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    // IPv6
    const ipv6Regex = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

    return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

/**
 * Generate a fingerprint from request headers when IP is unavailable
 * This prevents all "unknown" IPs from sharing a rate limit
 */
function generateRequestFingerprint(request: Request): string {
    const components = [
        request.headers.get("user-agent") || "",
        request.headers.get("accept-language") || "",
        request.headers.get("accept-encoding") || "",
        request.headers.get("sec-ch-ua") || "",
    ];

    // Simple hash
    const str = components.join("|");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }

    return `fp_${Math.abs(hash).toString(36)}`;
}

// ============================================================
// EXPORTS
// ============================================================

export { ENDPOINT_CONFIGS, ABUSE_CONFIG };

