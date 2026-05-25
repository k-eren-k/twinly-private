"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Get user's integration status
export async function getIntegrationStatus() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id },
            select: {
                // Spotify
                spotifyConnected: true,
                spotifyTokenExpiry: true,
                // Google Calendar
                googleCalendarConnected: true,
                // Discord
                discordConnected: true,
                discordUsername: true,
                // GitHub
                githubConnected: true,
                githubUsername: true,
                // Twitter
                twitterConnected: true,
                twitterUsername: true,
                // LinkedIn
                linkedinConnected: true,
            }
        });

        return {
            success: true,
            data: {
                spotify: {
                    connected: profile?.spotifyConnected ?? false,
                    tokenExpiry: profile?.spotifyTokenExpiry,
                },
                googleCalendar: {
                    connected: profile?.googleCalendarConnected ?? false,
                },
                discord: {
                    connected: profile?.discordConnected ?? false,
                    username: profile?.discordUsername,
                },
                github: {
                    connected: profile?.githubConnected ?? false,
                    username: profile?.githubUsername,
                },
                twitter: {
                    connected: profile?.twitterConnected ?? false,
                    username: profile?.twitterUsername,
                },
                linkedin: {
                    connected: profile?.linkedinConnected ?? false,
                }
            }
        };
    } catch (error) {
        console.error("Error fetching integration status:", error);
        return { success: false, error: "Failed to fetch integration status" };
    }
}

// Disconnect Spotify
export async function disconnectSpotify() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                spotifyConnected: false,
                spotifyAccessToken: null,
                spotifyRefreshToken: null,
                spotifyTokenExpiry: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting Spotify:", error);
        return { success: false, error: "Failed to disconnect Spotify" };
    }
}

// Disconnect Google Calendar
export async function disconnectGoogleCalendar() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                googleCalendarConnected: false,
                googleCalendarToken: null,
                googleCalendarRefresh: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting Google Calendar:", error);
        return { success: false, error: "Failed to disconnect Google Calendar" };
    }
}

// Disconnect Discord
export async function disconnectDiscord() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                discordConnected: false,
                discordAccessToken: null,
                discordRefreshToken: null,
                discordUserId: null,
                discordUsername: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting Discord:", error);
        return { success: false, error: "Failed to disconnect Discord" };
    }
}

// Disconnect GitHub
export async function disconnectGitHub() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                githubConnected: false,
                githubAccessToken: null,
                githubUsername: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting GitHub:", error);
        return { success: false, error: "Failed to disconnect GitHub" };
    }
}

// Disconnect Twitter
export async function disconnectTwitter() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                twitterConnected: false,
                twitterAccessToken: null,
                twitterRefreshToken: null,
                twitterUsername: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting Twitter:", error);
        return { success: false, error: "Failed to disconnect Twitter" };
    }
}

// Disconnect LinkedIn
export async function disconnectLinkedIn() {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: {
                linkedinConnected: false,
                linkedinAccessToken: null,
                linkedinRefreshToken: null,
            }
        });

        revalidatePath("/dashboard/integrations");
        return { success: true };
    } catch (error) {
        console.error("Error disconnecting LinkedIn:", error);
        return { success: false, error: "Failed to disconnect LinkedIn" };
    }
}

// Get Spotify Now Playing
export async function getSpotifyNowPlaying(userId: string) {
    try {
        const profile = await prisma.profile.findUnique({
            where: { userId },
            select: {
                spotifyConnected: true,
                spotifyAccessToken: true,
                spotifyRefreshToken: true,
                spotifyTokenExpiry: true,
            }
        });

        if (!profile?.spotifyConnected || !profile?.spotifyAccessToken) {
            return { success: false, isPlaying: false };
        }

        // Check if token expired
        if (profile.spotifyTokenExpiry && new Date() > profile.spotifyTokenExpiry) {
            // Token expired, would need to refresh here
            return { success: false, isPlaying: false, error: "Token expired" };
        }

        // Call Spotify API
        const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
            headers: { Authorization: `Bearer ${profile.spotifyAccessToken}` }
        });

        if (response.status === 204) {
            return { success: true, isPlaying: false };
        }

        if (!response.ok) {
            return { success: false, isPlaying: false };
        }

        const data = await response.json();

        if (!data.is_playing || !data.item) {
            return { success: true, isPlaying: false };
        }

        return {
            success: true,
            isPlaying: true,
            data: {
                title: data.item.name,
                artist: data.item.artists?.map((a: any) => a.name).join(", ") || "Unknown",
                album: data.item.album?.name || "Unknown",
                albumArt: data.item.album?.images?.[0]?.url || "",
                progress: data.progress_ms,
                duration: data.item.duration_ms,
            }
        };
    } catch (error) {
        console.error("Error fetching Spotify now playing:", error);
        return { success: false, isPlaying: false };
    }
}

