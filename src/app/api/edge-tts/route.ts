import { NextRequest, NextResponse } from "next/server";
// @ts-ignore
import { EdgeTTS, Constants } from "@andresaya/edge-tts";

export async function POST(req: NextRequest) {
    try {
        const { text, voice = "tr-TR-EmelNeural" } = await req.json();

        if (!text) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const tts = new EdgeTTS();
        await tts.saveMetadata(voice);

        // @ts-ignore
        const audioData = await tts.toBuffer(text);

        return new Response(new Uint8Array(audioData), {
            headers: {
                "Content-Type": "audio/mpeg",
                "Content-Length": audioData.byteLength.toString(),
            },
        });
    } catch (error: any) {
        console.error("Edge TTS Error:", error);
        return NextResponse.json(
            { error: "Failed to generate speech", details: error.message },
            { status: 500 }
        );
    }
}
