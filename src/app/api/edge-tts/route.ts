import { NextRequest, NextResponse } from "next/server";
import { EdgeTTS } from "@andresaya/edge-tts";

const MAX_CHARS = 5000;

export async function POST(req: NextRequest) {
    try {
        const { text, voice = "tr-TR-EmelNeural" } = await req.json();

        if (typeof text !== "string" || !text.trim()) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const tts = new EdgeTTS();
        await tts.synthesize(text.slice(0, MAX_CHARS), voice);
        const audio = tts.toBuffer();

        return new Response(new Uint8Array(audio), {
            headers: {
                "Content-Type": "audio/mpeg",
                "Content-Length": audio.byteLength.toString(),
            },
        });
    } catch (error: any) {
        console.error("Edge TTS Error:", error);
        return NextResponse.json({ error: "Failed to generate speech" }, { status: 500 });
    }
}
