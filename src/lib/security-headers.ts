import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Security headers configuration
 * Apply these headers to all responses for enhanced security
 */
export const securityHeaders = {
    // Prevent clickjacking attacks
    "X-Frame-Options": "SAMEORIGIN",

    // Prevent MIME type sniffing
    "X-Content-Type-Options": "nosniff",

    // Enable XSS protection (legacy browsers)
    "X-XSS-Protection": "1; mode=block",

    // Control referrer information
    "Referrer-Policy": "strict-origin-when-cross-origin",

    // Permissions Policy (formerly Feature-Policy)
    "Permissions-Policy": "camera=(), microphone=(self), geolocation=(), interest-cohort=()",

    // HSTS (uncomment for production with HTTPS)
    // "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

/**
 * Content Security Policy configuration
 * Adjust based on your application's needs
 */
export const cspDirectives = {
    "default-src": ["'self'"],
    "script-src": [
        "'self'", 
        "'unsafe-inline'", 
        "'unsafe-eval'", 
        "https://www.googletagmanager.com",
        "https://www.google-analytics.com",
        "https://ssl.google-analytics.com",
        "https://cdn.paddle.com",
        "https://public.profitwell.com"
    ],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.paddle.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    "img-src": [
        "'self'", 
        "data:", 
        "https:", 
        "blob:", 
        "https://twinly.me",
        "https://www.googletagmanager.com",
        "https://www.google-analytics.com"
    ],
    "connect-src": [
        "'self'", 
        "https://ipapi.co", 
        "https://api.gemini.ai",
        "https://www.google-analytics.com",
        "https://*.google-analytics.com",
        "https://*.analytics.google.com",
        "https://*.googletagmanager.com",
        "https://*.paddle.com",
        "https://*.paddleapi.com",
        "https://twinly.me",
        "https://www.twinly.me",
        "http://localhost:3000",
        "https://public.profitwell.com",
        "https://*.profitwell.com"
    ],
    "frame-src": [
        "'self'",
        "https://buy.paddle.com",
        "https://sandbox-checkout.paddle.com",
        "https://checkout.paddle.com",
        "https://checkout-service.paddle.com",
        "https://*.paddle.com"
    ],
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
};

/**
 * Build CSP header string from directives object
 */
export function buildCSP(directives: typeof cspDirectives): string {
    return Object.entries(directives)
        .map(([key, values]) => `${key} ${values.join(" ")}`)
        .join("; ");
}

/**
 * Apply security headers to a response
 */
export function applySecurityHeaders(response: NextResponse): NextResponse {
    // Apply standard security headers
    Object.entries(securityHeaders).forEach(([key, value]) => {
        response.headers.set(key, value);
    });

    // Apply CSP header
    response.headers.set("Content-Security-Policy", buildCSP(cspDirectives));

    return response;
}

/**
 * Security middleware function
 * Call this in your middleware.ts to apply security headers to all requests
 */
export function withSecurityHeaders(request: NextRequest): NextResponse {
    const response = NextResponse.next();
    return applySecurityHeaders(response);
}

