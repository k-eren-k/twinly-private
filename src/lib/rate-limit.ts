"use server";

/**
 * Simple in-memory rate limiter for authentication endpoints
 * In production, consider using Redis-based solution like @upstash/ratelimit
 */

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries every 60 seconds
if (typeof setInterval !== 'undefined') {
    setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of rateLimitStore.entries()) {
            if (now > entry.resetTime) {
                rateLimitStore.delete(key);
            }
        }
    }, 60000);
}

interface RateLimitConfig {
    maxRequests: number;
    windowMs: number;
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
    login: { maxRequests: 5, windowMs: 60000 },      // 5 attempts per minute
    signup: { maxRequests: 3, windowMs: 60000 },     // 3 attempts per minute
    api: { maxRequests: 100, windowMs: 60000 },      // 100 requests per minute
    passwordReset: { maxRequests: 3, windowMs: 300000 }, // 3 attempts per 5 minutes
};

export interface RateLimitResult {
    success: boolean;
    remaining: number;
    resetIn: number; // seconds until reset
    message?: string;
}

/**
 * Check if a request should be rate limited
 * @param identifier - Unique identifier (e.g., IP address, user email)
 * @param action - The action being performed (login, signup, api, passwordReset)
 * @returns RateLimitResult with success status and remaining attempts
 */
export async function checkRateLimit(
    identifier: string,
    action: keyof typeof RATE_LIMITS
): Promise<RateLimitResult> {
    // Bypass rate limiting in development mode
    if (process.env.NODE_ENV === 'development') {
        return { success: true, remaining: 999, resetIn: 0 };
    }

    const config = RATE_LIMITS[action];
    if (!config) {
        return { success: true, remaining: 999, resetIn: 0 };
    }

    const key = `${action}:${identifier}`;
    const now = Date.now();
    const entry = rateLimitStore.get(key);

    // No existing entry or expired - create new one
    if (!entry || now > entry.resetTime) {
        rateLimitStore.set(key, {
            count: 1,
            resetTime: now + config.windowMs,
        });
        return {
            success: true,
            remaining: config.maxRequests - 1,
            resetIn: Math.ceil(config.windowMs / 1000),
        };
    }

    // Check if limit exceeded
    if (entry.count >= config.maxRequests) {
        const resetIn = Math.ceil((entry.resetTime - now) / 1000);
        return {
            success: false,
            remaining: 0,
            resetIn,
            message: `Too many attempts. Please try again in ${resetIn} seconds.`,
        };
    }

    // Increment counter
    entry.count++;
    return {
        success: true,
        remaining: config.maxRequests - entry.count,
        resetIn: Math.ceil((entry.resetTime - now) / 1000),
    };
}

/**
 * Reset rate limit for a specific identifier and action
 * Useful after successful authentication
 */
export async function resetRateLimit(
    identifier: string,
    action: keyof typeof RATE_LIMITS
): Promise<void> {
    const key = `${action}:${identifier}`;
    rateLimitStore.delete(key);
}

/**
 * Get client IP from request headers
 * Works with various proxy configurations
 * Note: This is a helper function, not a Server Action
 */
function getClientIPFromHeaders(headers: Headers): string {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
        return forwarded.split(",")[0].trim();
    }

    const realIP = headers.get("x-real-ip");
    if (realIP) {
        return realIP;
    }

    return "unknown";
}

