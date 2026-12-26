import { NextRequest, NextResponse } from "next/server";
export const maxDuration = 60; // Allow up to 60s for AI operations on Vercel

import { auth } from "@/lib/auth";
import { GeminiProvider, OpenAIProvider, OllamaProvider, AIProvider } from "@/lib/ai-providers";
import { cleanBlocks, IMPORT_AI_OPTIONS } from "@/lib/knowledge-import";
import { parseDocumentText } from "@/lib/document-text";

const geminiProvider = new GeminiProvider();
const openaiProvider = new OpenAIProvider();
const ollamaProvider = new OllamaProvider();

// Supported file types
const SUPPORTED_EXTENSIONS = [".js", ".ts", ".tsx", ".py", ".md", ".txt", ".json", ".pdf", ".docx"];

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

        // Check file size (max 10MB to be safe, but let's stick to reasonable textual limits)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: "File size exceeds 10MB limit" }, { status: 400 });
        }

        const fileName = file.name.toLowerCase();
        const extension = "." + fileName.split(".").pop();

        if (!SUPPORTED_EXTENSIONS.includes(extension)) {
            return NextResponse.json({
                error: `Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`
            }, { status: 400 });
        }

        let content: string = "";

        // Extract content using unified parser
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        content = await parseDocumentText(buffer, fileName);

        // Cleaning and Truncating
        content = content.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
        if (content.length > 50000) {
            content = content.substring(0, 50000) + "\n... (truncated)";
        }

        if (content.length < 50) {
            return NextResponse.json({ error: "File content is too short to analyze." }, { status: 400 });
        }

        // AI Processing
        const prompt = `
        You are a smart Knowledge Extraction AI. 
        Your task is to analyze the following file content and split it into structured "knowledge blocks" that will be searched later to answer questions.
        
        File Name: ${file.name}
        Content:
        """
        ${content}
        """
        
        Rules:
        1. Identify the most important concepts, code snippets, documentation parts, or summaries.
        2. Create as many blocks as the file needs to be covered (1 for a short file, up to 12 for a long one), one topic per block.
        3. Assign a "title" (short, expressive).
        4. Assign "content" (up to 1500 chars, use Markdown). Keep every name, number, price, date and detail; do not shorten them away. Use the language of the file.
        5. Assign a "category" (e.g., Code, Docs, Guide, Config, Personal, etc.).
        6. Assign a "priority" (0-100 score of importance).
        7. Respond ONLY with valid JSON.
        
        Format:
        {
            "blocks": [
                { "title": "...", "content": "...", "category": "...", "priority": 80 }
            ]
        }
        `;

        const allProviders = [new GeminiProvider(), new OpenAIProvider(), new OllamaProvider()];
        const providers = [
            ...allProviders.filter(p => p.name === 'Gemini'),
            ...allProviders.filter(p => p.name !== 'Gemini')
        ];

        let responseText = "";
        let providerUsed = "";
        let lastError: any;

        const chatMessages = [
            { role: "user" as const, content: prompt }
        ];

        for (const provider of providers) {
            try {
                console.log(`Analyzing ${fileName} with ${provider.name}`);
                const response = await provider.generateResponse(chatMessages, "You are a JSON-only response bot. Output strictly valid JSON.", IMPORT_AI_OPTIONS);
                if (response && response.text) {
                    responseText = response.text;
                    providerUsed = provider.name;
                    break;
                }
            } catch (err: any) {
                console.warn(`Analysis: Provider ${provider.name} failed:`, err.message || err);
                lastError = err;
            }
        }

        if (!responseText) {
            throw lastError || new Error("All AI providers failed during analysis");
        }

        // Safety: ensure response is treated as string
        let jsonStr = responseText.trim();
        // Remove markdown
        jsonStr = jsonStr.replace(/^```json\n?/, "").replace(/\n?```$/, "");

        let result: { blocks: any[] } | null = null;

        try {
            result = JSON.parse(jsonStr);
        } catch (e: any) {
            console.warn("Analysis: Direct JSON parse failed, attempting repairs...");

            // Strategy: Assume we have {"blocks": [{...}, {...} <TRUNCATED>
            // We want to find the last '}' that closes a block, and append "]}"

            if (jsonStr.includes('"blocks": [')) {
                let bestAttempt = null;
                // Loop backwards searching for '}'
                let searchPos = jsonStr.lastIndexOf('}');

                while (searchPos > jsonStr.indexOf('[')) {
                    const potential = jsonStr.substring(0, searchPos + 1) + "]}";
                    try {
                        const parsed = JSON.parse(potential);
                        if (parsed.blocks && Array.isArray(parsed.blocks)) {
                            result = parsed;
                            break;
                        }
                    } catch { }

                    // Move back to previous }
                    searchPos = jsonStr.lastIndexOf('}', searchPos - 1);
                }
            }

            if (!result) {
                // If simple closing patches work
                const patches = ['"}', '"]}', '"]]}', ']}', '}'];
                for (const patch of patches) {
                    try {
                        result = JSON.parse(jsonStr + patch);
                        if (result) break;
                    } catch { }
                }
            }
        }


        if (!result || !result.blocks || !Array.isArray(result.blocks)) {
            console.error("Analysis: Failed to produce valid blocks from AI response.");
            // Return a friendly error structure instead of 500
            return NextResponse.json({
                success: false,
                error: "AI response processing failed. The content might be too complex or the model timed out.",
                debugInfo: "Invalid JSON structure"
            }, { status: 422 }); // Unprocessable Entity
        }

        return NextResponse.json({
            success: true,
            blocks: cleanBlocks(result.blocks, "Docs"),
            providerUsed: providerUsed
        });

    } catch (error: any) {
        console.error("Analysis Critical Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}

