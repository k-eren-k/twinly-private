"use server";

import prisma from "@/lib/db";

const db = prisma;


const RESERVED_USERNAMES = [
    "admin", "administrator", "root", "system", "support", "help", "info",
    "contact", "about", "pricing", "login", "register", "signup", "signin",
    "logout", "signout", "dashboard", "settings", "profile", "account",
    "api", "auth", "oauth", "legal", "terms", "privacy", "cookies",
    "status", "health", "metrics", "analytics", "stats", "graph",
    "explore", "search", "feed", "trending", "popular", "new",
    "jobs", "careers", "hiring", "team", "press", "media", "blog",
    "docs", "documentation", "guide", "tutorial", "faq", "wiki",
    "shop", "store", "cart", "checkout", "billing", "invoice",
    "plans", "features", "enterprise", "solutions", "partners",
    "security", "compliance", "sitemap", "robots", "manifest",
    "assets", "static", "public", "uploads", "images", "files",
    "mail", "email", "chat", "messages", "inbox", "notifications",
    "twinly", "folio", "app", "mobile", "desktop", "web",
    "dev", "development", "staging", "test", "prod", "production",
    "undefined", "null", "void", "user", "users", "guest", "anonymous"
];

export async function checkUsernameAvailability(username: string) {
    if (!username || username.length < 3) return { available: false, reason: "Too short" };
    if (username.length > 30) return { available: false, reason: "Too long" };

    const lowerUsername = username.toLowerCase();

    if (!/^[a-z0-9._-]+$/.test(lowerUsername)) {
        return { available: false, reason: "Invalid characters" };
    }

    if (RESERVED_USERNAMES.includes(lowerUsername)) {
        return { available: false, reason: "Reserved" };
    }

    try {
        const existingUser = await db.user.findUnique({
            where: { username: lowerUsername },
            select: { id: true },
        });

        if (existingUser) {
            return { available: false, reason: "Taken" };
        }

        return { available: true };
    } catch (error) {
        console.error("Error checking username availability:", error);
        // Fail closed if DB is down, or maybe fail open? Secure choice is fail closed (unavailable).
        return { available: false, reason: "Error checking" };
    }
}

