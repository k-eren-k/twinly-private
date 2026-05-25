import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { defaultWidgetSettings, type WidgetSettings } from "@/lib/widget-types";

// GET: Get widget settings for the authenticated user
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id },
            select: { widgetSettings: true }
        });

        if (!profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        const settings: WidgetSettings = profile.widgetSettings
            ? JSON.parse(profile.widgetSettings)
            : defaultWidgetSettings;

        return NextResponse.json({ settings });
    } catch (error) {
        console.error("Widget settings GET error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// PUT: Update widget settings
export async function PUT(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { settings } = await request.json();

        if (!settings) {
            return NextResponse.json({ error: "Settings required" }, { status: 400 });
        }

        // Merge with defaults to ensure all fields exist
        const mergedSettings: WidgetSettings = {
            ...defaultWidgetSettings,
            ...settings
        };

        await prisma.profile.update({
            where: { userId: session.user.id },
            data: { widgetSettings: JSON.stringify(mergedSettings) }
        });

        return NextResponse.json({ success: true, settings: mergedSettings });
    } catch (error) {
        console.error("Widget settings PUT error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

