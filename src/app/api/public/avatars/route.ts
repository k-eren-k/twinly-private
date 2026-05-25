import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET() {
    try {
        // Fetch users who have an avatar and a public profile
        const profiles = await prisma.profile.findMany({
            where: {
                isPublic: true,
                AND: [
                    { avatarUrl: { not: null } },
                    { avatarUrl: { not: "" } }
                ]
            },
            select: {
                avatarUrl: true,
            },
            take: 20, // Fetch a pool of 20
        });

        // Shuffle, take 4, and ensure relative paths for local images
        const shuffled = (profiles as { avatarUrl: string }[])
            .sort(() => 0.5 - Math.random())
            .slice(0, 4)
            .map(p => {
                let url = p.avatarUrl;
                if (!url) return { avatarUrl: "" };

                // If it's an internal URL, make it relative
                if (url.includes("twinly.me")) {
                    const domain = "twinly.me";
                    const parts = url.split(domain);
                    url = parts[parts.length - 1];
                }
                return { avatarUrl: url };
            })
            .filter(p => p.avatarUrl !== "");

        return NextResponse.json(shuffled);
    } catch (error) {
        console.error("Error fetching avatars:", error);
        return NextResponse.json([], { status: 500 });
    }
}
