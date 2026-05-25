import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncSpotifyData, syncGitHubData, syncDiscordData, syncTwitterData, syncGoogleCalendarData } from "@/lib/integration-sync";

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    try {
        // Run syncs in parallel
        await Promise.allSettled([
            syncSpotifyData(userId),
            syncGitHubData(userId),
            syncDiscordData(userId),
            syncTwitterData(userId),
            syncGoogleCalendarData(userId),
        ]);

        return NextResponse.json({ success: true, message: "Sync completed" });
    } catch (error) {
        console.error("Sync error:", error);
        return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
}

