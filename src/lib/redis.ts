/**
 * Upstash Redis Client for Vercel Serverless
 * 
 * This provides a Redis connection that works in:
 * - Vercel Edge Functions
 * - Vercel Serverless Functions
 * - Local development
 * 
 * Environment Variables Required:
 * - UPSTASH_REDIS_REST_URL
 * - UPSTASH_REDIS_REST_TOKEN
 */

import { Redis } from "@upstash/redis";

// Singleton pattern for Redis client
let redisClient: Redis | null = null;
let redisDisabledDueToAuth = false;

export function getRedisClient(): Redis | null {
    if (redisDisabledDueToAuth) return null;

    // Already initialized
    if (redisClient) return redisClient;

    // Check for required environment variables
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token || token === 'your-token' || url.includes('your-url')) {
        return null;
    }

    try {
        redisClient = new Redis({ url, token });
        return redisClient;
    } catch (error) {
        console.error("[Redis] Initialization error:", error);
        return null;
    }
}

/**
 * Handle Redis error and disable if it's an auth error
 */
function handleRedisError(error: any) {
    const errorStr = String(error);
    if (errorStr.includes("WRONGPASS") || errorStr.includes("Unauthorized")) {
        console.error("[Redis] Authentication failed! High-performance rate limiting disabled. Falling back to memory.");
        redisDisabledDueToAuth = true;
        redisClient = null;
    } else {
        console.error("[Redis] Operation error:", error);
    }
}

/**
 * Check if Redis is available
 */
export function isRedisAvailable(): boolean {
    return getRedisClient() !== null;
}

/**
 * Redis key prefixes for organization
 */
export const REDIS_KEYS = {
    // Rate limiting
    rateLimit: (ip: string, endpoint: string) => `rl:${endpoint}:${ip}`,
    rateLimitSliding: (ip: string, endpoint: string, timestamp: number) =>
        `rls:${endpoint}:${ip}:${Math.floor(timestamp / 1000)}`,

    // Abuse tracking
    abuseScore: (ip: string) => `abuse:score:${ip}`,
    abuseViolations: (ip: string) => `abuse:violations:${ip}`,

    // IP blocking
    blockedIP: (ip: string) => `blocked:${ip}`,

    // DDoS protection
    ddosCounter: (ip: string) => `ddos:counter:${ip}`,
    ddosSuspicious: (ip: string) => `ddos:suspicious:${ip}`,

    // Security events
    securityEvent: (id: string) => `sec:event:${id}`,
    securityEventsByIP: (ip: string) => `sec:ip:${ip}`,

    // Session tracking
    session: (sessionId: string) => `session:${sessionId}`,
} as const;

export async function redisGet<T>(key: string): Promise<T | null> {
    const client = getRedisClient();
    if (!client) return null;

    try {
        return await client.get(key) as T | null;
    } catch (error) {
        handleRedisError(error);
        return null;
    }
}

export async function redisSet(
    key: string,
    value: string | number | object,
    options?: { ex?: number }
): Promise<boolean> {
    const client = getRedisClient();
    if (!client) return false;

    try {
        if (options?.ex) {
            await client.set(key, value, { ex: options.ex });
        } else {
            await client.set(key, value);
        }
        return true;
    } catch (error) {
        handleRedisError(error);
        return false;
    }
}

export async function redisIncr(key: string): Promise<number | null> {
    const client = getRedisClient();
    if (!client) return null;

    try {
        return await client.incr(key);
    } catch (error) {
        handleRedisError(error);
        return null;
    }
}

export async function redisExpire(key: string, seconds: number): Promise<boolean> {
    const client = getRedisClient();
    if (!client) return false;

    try {
        const result = await client.expire(key, seconds);
        return result === 1;
    } catch (error) {
        console.error("[Redis] EXPIRE error:", error);
        return false;
    }
}

export async function redisDel(key: string): Promise<boolean> {
    const client = getRedisClient();
    if (!client) return false;

    try {
        await client.del(key);
        return true;
    } catch (error) {
        console.error("[Redis] DEL error:", error);
        return false;
    }
}

export async function redisTTL(key: string): Promise<number> {
    const client = getRedisClient();
    if (!client) return -2;

    try {
        return await client.ttl(key);
    } catch (error) {
        console.error("[Redis] TTL error:", error);
        return -2;
    }
}

/**
 * Atomic increment with expiry (for counters)
 * Returns the new value
 */
export async function redisIncrWithExpiry(key: string, expirySeconds: number): Promise<number | null> {
    const client = getRedisClient();
    if (!client) return null;

    try {
        // Use pipeline for atomicity
        const pipeline = client.pipeline();
        pipeline.incr(key);
        pipeline.expire(key, expirySeconds);
        const results = await pipeline.exec();
        return results[0] as number;
    } catch (error) {
        handleRedisError(error);
        return null;
    }
}

/**
 * Add to sorted set with score (for sliding window)
 */
export async function redisZAdd(key: string, score: number, member: string): Promise<boolean> {
    const client = getRedisClient();
    if (!client) return false;

    try {
        await client.zadd(key, { score, member });
        return true;
    } catch (error) {
        console.error("[Redis] ZADD error:", error);
        return false;
    }
}

/**
 * Count members in score range (for sliding window)
 */
export async function redisZCount(key: string, min: number, max: number): Promise<number> {
    const client = getRedisClient();
    if (!client) return 0;

    try {
        return await client.zcount(key, min, max);
    } catch (error) {
        console.error("[Redis] ZCOUNT error:", error);
        return 0;
    }
}

/**
 * Remove members outside score range (cleanup old entries)
 */
export async function redisZRemRangeByScore(key: string, min: number, max: number): Promise<number> {
    const client = getRedisClient();
    if (!client) return 0;

    try {
        return await client.zremrangebyscore(key, min, max);
    } catch (error) {
        console.error("[Redis] ZREMRANGEBYSCORE error:", error);
        return 0;
    }
}

