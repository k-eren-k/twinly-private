import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
    try {
        // Auth opsiyonel - ziyaretçiler de kullanabilir
        const session = await auth();
        const userId = session?.user?.id;

        const body = await request.json();
        const { text, voiceId } = body;

        if (!text) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const apiKey = process.env.ELEVENLABS_API_KEY;
        if (!apiKey) {
            // ElevenLabs API key yoksa browser'ın yerleşik TTS'ini kullan diye frontend'e sinyal gönder
            return NextResponse.json({
                error: "ElevenLabs API Key is missing",
                useBrowserTTS: true
            }, { status: 503 });
        }

        // Determine which voice to use
        let targetVoiceId = voiceId;

        if (!targetVoiceId && userId) {
            // Giriş yapmış kullanıcı varsa onun cloned voice'unu al
            const profile = await prisma.profile.findUnique({
                where: { userId },
                select: { elevenLabsVoiceId: true }
            });

            targetVoiceId = profile?.elevenLabsVoiceId;
        }

        // Default voice if none found (Adam - standard ElevenLabs voice)
        if (!targetVoiceId) {
            targetVoiceId = "pNInz6obpgDQGcFmaJgB";
        }

        // Call ElevenLabs TTS API
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}/stream`, {
            method: "POST",
            headers: {
                "xi-api-key": apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                text: text,
                model_id: "eleven_multilingual_v2", // Supports Turkish better
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75,
                }
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("ElevenLabs TTS error:", errorText);
            return NextResponse.json({ error: "TTS generation failed" }, { status: response.status });
        }

        // Return streaming response
        // Note: For Next.js App Router, we can return the body stream directly or as Blob
        // But for simplicity in frontend, returning the blob/buffer is safer for now unless using specific streaming hooks

        const audioBuffer = await response.arrayBuffer();

        return new NextResponse(audioBuffer, {
            headers: {
                "Content-Type": "audio/mpeg",
                "Content-Length": audioBuffer.byteLength.toString(),
            },
        });

    } catch (error: any) {
        console.error("TTS error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}

