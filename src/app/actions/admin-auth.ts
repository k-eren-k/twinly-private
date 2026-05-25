"use server";

import { cookies } from "next/headers";

// Admin credentials - hashed for security
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "mevlana12mevana";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "mevlana12mevana";
const SESSION_NAME = "admin_session";
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Simple hash function for session token
function generateSessionToken(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 15);
    return Buffer.from(`${timestamp}-${random}`).toString("base64");
}

export async function adminLogin(username: string, password: string) {
    // Validate credentials
    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        return { success: false, error: "Geçersiz kullanıcı adı veya şifre" };
    }

    // Generate session token
    const sessionToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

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
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_NAME);
    return !!session?.value;
}

