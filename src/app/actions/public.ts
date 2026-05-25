"use server";

import prisma from "@/lib/db";

export async function getRandomAvatars(count: number = 4) {
    try {
        // Count total public profiles to enable true random skipping
        const total = await prisma.profile.count({
            where: { isPublic: true }
        });

        const skip = Math.max(0, Math.floor(Math.random() * (total - count)));

        const profiles = await prisma.profile.findMany({
            where: {
                isPublic: true,
            },
            select: {
                avatarUrl: true,
                user: {
                    select: {
                        name: true,
                        username: true,
                    }
                }
            },
            skip: skip,
            take: count * 2, // Take a bit more to ensure variety
        });

        // Shuffle and take requested count
        const shuffled = profiles.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count).map((p: any) => ({
            avatarUrl: p.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.user.username}`,
            name: p.user.name || p.user.username,
        }));
    } catch (error) {
        console.error("Error fetching random avatars:", error);
        return [];
    }
}
