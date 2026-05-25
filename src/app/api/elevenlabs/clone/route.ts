import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const apiKey = process.env.ELEVENLABS_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: "ElevenLabs API Key is missing in server configuration" }, { status: 500 });
        }

        // Create a new FormData for ElevenLabs
        const elevenLabsFormData = new FormData();
        elevenLabsFormData.append("files", file);
        elevenLabsFormData.append("name", `User-${session.user.username}`);
        elevenLabsFormData.append("description", "User voice clone from profile");
        // labels is optional

        // Call ElevenLabs API to add voice
        const response = await fetch("https://api.elevenlabs.io/v1/voices/add", {
            method: "POST",
            headers: {
                "xi-api-key": apiKey,
                // Note: Do not set Content-Type header when using FormData, fetch does it automatically with boundary
            },
            body: elevenLabsFormData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error("ElevenLabs error:", errorData);

            if (response.status === 401) {
                return NextResponse.json({ error: "Invalid ElevenLabs API Key" }, { status: 401 });
            }

            return NextResponse.json({
                error: `ElevenLabs API error: ${errorData.detail?.message || errorData.detail || "Unknown error"}`
            }, { status: response.status });
        }

        const data = await response.json();
        const voiceId = data.voice_id;

        if (!voiceId) {
            return NextResponse.json({ error: "No voice ID returned from ElevenLabs" }, { status: 500 });
        }

        // Save voiceId to user profile
        await prisma.profile.update({
            where: { userId: session.user.id },
            data: { elevenLabsVoiceId: voiceId },
        });

        return NextResponse.json({ success: true, voiceId });

    } catch (error: any) {
        console.error("Voice cloning error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}

