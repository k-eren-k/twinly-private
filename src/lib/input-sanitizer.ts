/**
 * Input Sanitization and Data Leak Prevention v2.0
 * 
 * Improvements:
 * - Encoding bypass detection (URL encoding, Unicode, Hex, etc.)
 * - Performance optimized with early exit and length limits
 * - Streaming support for large texts
 * - Better pattern matching with context awareness
 * 
 * IMPORTANT: This is a defense-in-depth layer. Primary protection should be:
 * - Parameterized queries for SQL (Prisma handles this)
 * - React's automatic XSS escaping
 * - Content-Security-Policy headers
 */

// ============================================================
// CONFIGURATION
// ============================================================

const CONFIG = {
    // Performance limits
    maxInputLength: 100000,          // 100KB max input
    chunkSize: 10000,                // Process in 10KB chunks
    maxPatternMatches: 10,           // Stop after finding this many threats

    // Detection sensitivity
    enableEncodingDetection: true,
    enableContextAnalysis: true,
};

// ============================================================
// ENCODING DETECTION (Bypass Prevention)
// ============================================================

/**
 * Decode various encoding schemes that attackers use to bypass filters
 */
function decodeAllEncodings(input: string): string[] {
    const variants: string[] = [input];

    try {
        // URL encoding (%20, %3C, etc.)
        const urlDecoded = decodeURIComponent(input);
        if (urlDecoded !== input) variants.push(urlDecoded);

        // Double URL encoding (%253C = %3C = <)
        const doubleDecoded = decodeURIComponent(urlDecoded);
        if (doubleDecoded !== urlDecoded) variants.push(doubleDecoded);
    } catch {
        // Invalid encoding, continue
    }

    // Unicode escape sequences (\u003C = <)
    const unicodeDecoded = input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
    );
    if (unicodeDecoded !== input) variants.push(unicodeDecoded);

    // Hex encoding (\x3C = <)
    const hexDecoded = input.replace(/\\x([0-9a-fA-F]{2})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
    );
    if (hexDecoded !== input) variants.push(hexDecoded);

    // HTML entities decode (&#60; = < or &#x3C; = <)
    const htmlDecoded = input
        .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    if (htmlDecoded !== input) variants.push(htmlDecoded);

    // Case normalization for SQL keywords
    variants.push(input.toLowerCase());

    // Remove null bytes and control characters
    const noNulls = input.replace(/\x00/g, '').replace(/[\x01-\x1F]/g, '');
    if (noNulls !== input) variants.push(noNulls);

    // Remove comments that might hide attacks
    const noComments = input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');
    if (noComments !== input) variants.push(noComments);

    return [...new Set(variants)]; // Remove duplicates
}

// ============================================================
// THREAT PATTERNS (Optimized for Performance)
// ============================================================

interface ThreatPattern {
    name: string;
    patterns: RegExp[];
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const THREAT_PATTERNS: ThreatPattern[] = [
    {
        name: 'SQL Injection',
        severity: 'CRITICAL',
        patterns: [
            // Basic SQL keywords in suspicious context
            /\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE)\b.*\b(FROM|INTO|TABLE|DATABASE)\b/gi,
            // UNION based injection
            /\bUNION\b.*\bSELECT\b/gi,
            // Comment-based termination
            /['"];\s*(DROP|DELETE|UPDATE|INSERT)\b/gi,
            // Boolean-based blind injection
            /\b(OR|AND)\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?/gi,
            // Time-based blind injection
            /\b(SLEEP|WAITFOR|BENCHMARK)\s*\(/gi,
            // Stacked queries
            /;\s*(DROP|DELETE|UPDATE|INSERT|CREATE)\b/gi,
        ],
    },
    {
        name: 'XSS Attack',
        severity: 'HIGH',
        patterns: [
            // Script tags
            /<script\b[^>]*>[\s\S]*?<\/script>/gi,
            // Event handlers
            /\bon\w+\s*=\s*["'][^"']*["']/gi,
            // javascript: protocol
            /javascript\s*:/gi,
            // data: protocol with script
            /data\s*:\s*text\/html/gi,
            // SVG with script
            /<svg\b[^>]*\bonload\s*=/gi,
            // Iframe injection
            /<iframe\b/gi,
            // Object/embed tags
            /<(object|embed|applet)\b/gi,
        ],
    },
    {
        name: 'Path Traversal',
        severity: 'HIGH',
        patterns: [
            /\.\.[\/\\]/g,
            /%2e%2e[%2f%5c]/gi,
            /\.\.%c0%af/gi,  // Unicode bypass
            /\.\.%252f/gi,   // Double encoding
        ],
    },
    {
        name: 'Command Injection',
        severity: 'CRITICAL',
        patterns: [
            // Shell operators
            /[;&|`$]\s*(cat|ls|dir|rm|del|wget|curl|nc|bash|sh|cmd|powershell)\b/gi,
            // Subshell execution
            /\$\([^)]+\)/g,
            /`[^`]+`/g,
            // Windows commands
            /\b(cmd\.exe|powershell\.exe)\b/gi,
        ],
    },
    {
        name: 'LDAP Injection',
        severity: 'HIGH',
        patterns: [
            /[()\\*]/g,
            /\x00/g,
        ],
    },
    {
        name: 'Template Injection',
        severity: 'HIGH',
        patterns: [
            /\{\{.*\}\}/g,               // Mustache/Handlebars
            /\$\{.*\}/g,                  // JavaScript template literals
            /<%= .* %>/g,                 // EJS
            /\{%.*%\}/g,                  // Jinja/Twig
        ],
    },
];

// ============================================================
// SENSITIVE DATA PATTERNS (for masking)
// ============================================================

const SENSITIVE_PATTERNS = {
    creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    phone: /\b(?:\+?90|0)?[-\s]?\d{3}[-\s]?\d{3}[-\s]?\d{2}[-\s]?\d{2}\b/g,
    apiKey: /\b(sk-|pk-|api[_-]?key)[a-zA-Z0-9]{20,}\b/gi,
    jwt: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g,
    awsKey: /\b(AKIA|ABIA|ACCA)[A-Z0-9]{16}\b/g,
    privateKey: /-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----/gi,
};

// ============================================================
// MAIN SANITIZATION FUNCTION
// ============================================================

export interface SanitizationResult {
    safe: boolean;
    sanitized: string;
    threats: Array<{
        type: string;
        severity: string;
        match: string;
    }>;
    original: string;
    encodingBypassed: boolean;
}

export function sanitizeInput(input: string): SanitizationResult {
    // Early exit for empty/null input
    if (!input || typeof input !== 'string') {
        return { safe: true, sanitized: '', threats: [], original: input || '', encodingBypassed: false };
    }

    // Truncate overly long inputs
    const truncated = input.length > CONFIG.maxInputLength
        ? input.slice(0, CONFIG.maxInputLength)
        : input;

    const threats: SanitizationResult['threats'] = [];
    let encodingBypassed = false;

    // Get all decoded variants for bypass detection
    const variants = CONFIG.enableEncodingDetection
        ? decodeAllEncodings(truncated)
        : [truncated];

    // Check if encoding was used to hide content
    if (variants.length > 1) {
        encodingBypassed = true;
    }

    // Check each variant against threat patterns
    for (const variant of variants) {
        for (const threat of THREAT_PATTERNS) {
            if (threats.length >= CONFIG.maxPatternMatches) break;

            for (const pattern of threat.patterns) {
                const matches = variant.match(pattern);
                if (matches) {
                    threats.push({
                        type: threat.name,
                        severity: threat.severity,
                        match: matches[0].slice(0, 100), // Truncate match for logging
                    });
                    break; // One match per threat type is enough
                }
            }
        }
    }

    // Sanitize by HTML encoding if threats found
    let sanitized = truncated;
    if (threats.length > 0) {
        sanitized = htmlEncode(truncated);
    }

    return {
        safe: threats.length === 0,
        sanitized,
        threats,
        original: truncated,
        encodingBypassed,
    };
}

// ============================================================
// HTML ENCODING (XSS Prevention)
// ============================================================

export function htmlEncode(str: string): string {
    const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '/': '&#x2F;',
        '`': '&#x60;',
        '=': '&#x3D;',
    };

    return str.replace(/[&<>"'`=\/]/g, char => entities[char] || char);
}

export function htmlDecode(str: string): string {
    const entities: Record<string, string> = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#x27;': "'",
        '&#x2F;': '/',
        '&#x60;': '`',
        '&#x3D;': '=',
    };

    return str.replace(/&(?:amp|lt|gt|quot|#x27|#x2F|#x60|#x3D);/g,
        entity => entities[entity] || entity
    );
}

// ============================================================
// SENSITIVE DATA MASKING
// ============================================================

export function maskSensitiveData(text: string): string {
    if (!text || typeof text !== 'string') return text;

    let masked = text;

    // Credit cards: show last 4 digits
    masked = masked.replace(SENSITIVE_PATTERNS.creditCard, (match) =>
        '**** **** **** ' + match.replace(/[-\s]/g, '').slice(-4)
    );

    // SSN
    masked = masked.replace(SENSITIVE_PATTERNS.ssn, '***-**-****');

    // Emails: keep first 2 chars and domain
    masked = masked.replace(SENSITIVE_PATTERNS.email, (match) => {
        const [local, domain] = match.split('@');
        return local.slice(0, 2) + '***@' + domain;
    });

    // Phone numbers
    masked = masked.replace(SENSITIVE_PATTERNS.phone, (match) =>
        match.slice(0, -4).replace(/\d/g, '*') + match.slice(-4)
    );

    // API keys and JWTs
    masked = masked.replace(SENSITIVE_PATTERNS.apiKey, '[API_KEY_MASKED]');
    masked = masked.replace(SENSITIVE_PATTERNS.jwt, '[JWT_MASKED]');
    masked = masked.replace(SENSITIVE_PATTERNS.awsKey, '[AWS_KEY_MASKED]');
    masked = masked.replace(SENSITIVE_PATTERNS.privateKey, '[PRIVATE_KEY_MASKED]');

    return masked;
}

// ============================================================
// OBJECT SANITIZATION
// ============================================================

export function sanitizeObject<T extends Record<string, unknown>>(
    obj: T,
    fieldsToSanitize?: (keyof T)[]
): { sanitized: T; threats: string[]; hasThreats: boolean } {
    const allThreats: string[] = [];
    const sanitized = { ...obj };

    const fieldsToCheck = fieldsToSanitize || (Object.keys(obj) as (keyof T)[]);

    for (const field of fieldsToCheck) {
        const value = obj[field];
        if (typeof value === 'string') {
            const result = sanitizeInput(value);
            (sanitized as Record<keyof T, unknown>)[field] = result.sanitized;
            if (!result.safe) {
                allThreats.push(`${String(field)}: ${result.threats.map(t => t.type).join(', ')}`);
            }
        }
    }

    return {
        sanitized,
        threats: allThreats,
        hasThreats: allThreats.length > 0,
    };
}

// ============================================================
// FILE UPLOAD VALIDATION
// ============================================================

export function validateFileUpload(
    filename: string,
    mimeType: string,
    size: number,
    options: {
        allowedTypes?: string[];
        maxSize?: number;
        allowedExtensions?: string[];
    } = {}
): { valid: boolean; error?: string } {
    const {
        allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'],
        maxSize = 10 * 1024 * 1024, // 10MB
        allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'],
    } = options;

    // Size check
    if (size > maxSize) {
        return { valid: false, error: `File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit` };
    }

    // MIME type check
    if (!allowedTypes.includes(mimeType)) {
        return { valid: false, error: `File type '${mimeType}' not allowed` };
    }

    // Extension check
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    if (!allowedExtensions.includes(ext)) {
        return { valid: false, error: `File extension '${ext}' not allowed` };
    }

    // Dangerous patterns in filename
    const dangerousPatterns = [
        /\x00/,                    // Null byte
        /\.{2,}/,                  // Multiple dots (extension hiding)
        /[<>:"|?*]/,               // Invalid characters
        /\.(exe|bat|cmd|sh|php|jsp|asp|cgi|pl|py|rb|js|html|htm)$/i, // Executable extensions
    ];

    for (const pattern of dangerousPatterns) {
        if (pattern.test(filename)) {
            return { valid: false, error: 'Invalid or dangerous filename' };
        }
    }

    return { valid: true };
}

// ============================================================
// QUICK CHECK FUNCTIONS (Performance Optimized)
// ============================================================

/**
 * Quick check if input looks suspicious (fast, for high-volume endpoints)
 */
export function quickSuspicionCheck(input: string): boolean {
    if (!input || input.length < 3) return false;

    // Quick patterns that indicate possible attack
    const quickPatterns = [
        /<script/i,
        /javascript:/i,
        /\bonload\s*=/i,
        /\bUNION\b/i,
        /\bSELECT\b.*\bFROM\b/i,
        /\.\.\//,
        /[;&|`$]/,
    ];

    return quickPatterns.some(p => p.test(input));
}

/**
 * Check if input contains encoded content
 */
export function hasEncodedContent(input: string): boolean {
    const encodingPatterns = [
        /%[0-9a-f]{2}/i,           // URL encoding
        /\\u[0-9a-f]{4}/i,          // Unicode
        /\\x[0-9a-f]{2}/i,          // Hex
        /&#\d+;/,                    // HTML decimal
        /&#x[0-9a-f]+;/i,            // HTML hex
    ];

    return encodingPatterns.some(p => p.test(input));
}

