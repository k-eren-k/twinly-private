"use server";

import { prisma } from "@/lib/prisma";
import { Redis } from "@upstash/redis";
import { revalidatePath } from "next/cache";

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function togglePageStatus(path: string, isEnabled: boolean) {
    try {
        // 1. Update Database
        await prisma.pageStatus.upsert({
            where: { path },
            update: { isEnabled },
            create: { path, isEnabled },
        });

        // 2. Update Redis Cache for Middleware
        // Key format: "page_status:/path"
        await redis.set(`page_status:${path}`, isEnabled);

        revalidatePath("/admin/pages");
        return { success: true };
    } catch (error) {
        console.error("Failed to toggle page status:", error);
        return { success: false, error: "Failed to update page status" };
    }
}

export async function getPageStatus(path: string) {
    try {
        const status = await prisma.pageStatus.findUnique({
            where: { path },
        });
        return status?.isEnabled ?? true; // Default to enabled if not found
    } catch (error) {
        return true; // Fail open
    }
}

export async function getAllPageStatuses() {
    try {
        return await prisma.pageStatus.findMany({
            orderBy: { path: "asc" },
        });
    } catch (error) {
        console.error("Failed to fetch page statuses:", error);
        return [];
    }
}

