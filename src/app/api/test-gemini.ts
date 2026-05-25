import { GeminiProvider } from "@/lib/ai-providers";
import { AI_CONFIG } from "@/lib/ai-config";
import dotenv from "dotenv";

dotenv.config();

async function test() {
    console.log("Testing Gemini with model:", AI_CONFIG.GEMINI.MODEL_NAME);
    const provider = new GeminiProvider();
    try {
        const res = await provider.generateResponse([{ role: "user", content: "Say hello and output a valid JSON object: {\"message\": \"hello\"}" }]);
        console.log("Response:", res.text);
    } catch (e) {
        console.error("Gemini failed:", e);
    }
}

test();
