import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
        where: { userId: session.user.id },
        select: {
            spotifyConnected: true,
            githubConnected: true,
            discordConnected: true,
            twitterConnected: true,
            linkedinConnected: true,
            googleCalendarConnected: true,
        }
    });

    if (!profile) {
        return NextResponse.json({
            spotify: false,
            github: false,
            discord: false,
            twitter: false,
            linkedin: false,
            googleCalendar: false,
        });
    }

    return NextResponse.json({
        spotify: profile.spotifyConnected,
        github: profile.githubConnected,
        discord: profile.discordConnected,
        twitter: profile.twitterConnected,
        linkedin: profile.linkedinConnected,
        googleCalendar: profile.googleCalendarConnected,
    });
}

