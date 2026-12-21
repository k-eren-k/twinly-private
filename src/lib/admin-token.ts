// İmzalı admin oturum token'ı. Web Crypto kullanır: hem Edge middleware hem Node'da çalışır.
export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MS = 24 * 60 * 60 * 1000;

const encoder = new TextEncoder();

function getSecret(): string | null {
    const secret = process.env.ADMIN_SESSION_SECRET || process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
    return secret && secret.length >= 16 ? secret : null;
}

async function sign(payload: string, secret: string): Promise<string> {
    const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`admin-session:${payload}`));
    return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createAdminToken(now = Date.now()): Promise<string> {
    const secret = getSecret();
    if (!secret) throw new Error("ADMIN_SESSION_SECRET (veya NEXTAUTH_SECRET) en az 16 karakter olmalı");
    const payload = String(now + ADMIN_SESSION_MS);
    return `${payload}.${await sign(payload, secret)}`;
}

export async function verifyAdminToken(token: string | undefined | null, now = Date.now()): Promise<boolean> {
    const secret = getSecret();
    if (!secret || !token) return false;
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra !== undefined || !/^\d+$/.test(payload)) return false;
    if (Number(payload) <= now) return false;
    const expected = await sign(payload, secret);
    if (expected.length !== signature.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    return diff === 0;
}
