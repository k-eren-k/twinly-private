"use server";

import { cookies, headers } from "next/headers";
import { createHash, timingSafeEqual } from "node:crypto";
import { ADMIN_SESSION_COOKIE as SESSION_NAME, ADMIN_SESSION_MS, createAdminToken } from "@/lib/admin-token";
import { isAdminRequest } from "@/lib/admin-guard";
import { checkRateLimit } from "@/lib/rate-limiter";

const same = (a: string, b: string) =>
    timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function adminLogin(username: string, password: string) {
    const requestHeaders = await headers();
    const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const rate = await checkRateLimit(ip, "/login");
    if (!rate.allowed) return { success: false, error: "Çok fazla deneme. Biraz sonra tekrar dene." };

    // Varsayılan şifre yok: env tanımlı değilse giriş kapalı.
    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
        console.error("[admin] ADMIN_USERNAME / ADMIN_PASSWORD tanımlı değil, giriş kapalı.");
        return { success: false, error: "Geçersiz kullanıcı adı veya şifre" };
    }
    const userOk = same(String(username), ADMIN_USERNAME);
    const passOk = same(String(password), ADMIN_PASSWORD);
    if (!userOk || !passOk) {
        return { success: false, error: "Geçersiz kullanıcı adı veya şifre" };
    }

    const sessionToken = await createAdminToken();
    const expiresAt = new Date(Date.now() + ADMIN_SESSION_MS);

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set(SESSION_NAME, sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: expiresAt,
        path: "/",
    });

    return { success: true };
}

export async function adminLogout() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_NAME);
    return { success: true };
}

export async function checkAdminAuth(): Promise<boolean> {
    return isAdminRequest();
}
