import { safeFetch } from "@/lib/safe-fetch";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { GeminiProvider } from "@/lib/ai-providers";

const aiProvider = new GeminiProvider();

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { url } = await request.json();

        if (!url) {
            return NextResponse.json({ error: "URL is required" }, { status: 400 });
        }

        // Validate URL
        try {
            new URL(url);
        } catch {
            return NextResponse.json({ error: "Invalid URL format" }, { status: 400 });
        }

        // Fetch the page content
        const response = await safeFetch(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (compatible; KnowledgeBot/1.0)",
            },
        });

        if (!response.ok) {
            return NextResponse.json({
                error: `Failed to fetch URL: ${response.status}`
            }, { status: 400 });
        }

        const html = await response.text();

        // Extract text content (basic HTML to text conversion)
        const textContent = extractTextFromHTML(html);

        if (textContent.length < 100) {
            return NextResponse.json({
                error: "Page content too short or couldn't be extracted"
            }, { status: 400 });
        }

        // Limit content size
        const limitedContent = textContent.substring(0, 30000);

        // Analyze with Ollama
        const prompt = `You are a knowledge extraction expert. Analyze this web page content and extract meaningful knowledge blocks.

URL: ${url}
PAGE CONTENT:
${limitedContent}

Generate 3-7 knowledge blocks based on the content. Each block should:
1. Have a clear, descriptive title (max 100 chars)
2. Contain useful information extracted from the page (max 500 chars)
3. Have a relevant category (e.g., "Article", "Tutorial", "Documentation", "News", etc.)
4. Have a priority score (0-100, higher = more important)

IMPORTANT: 
- Extract ACTUAL content from the page, not generic descriptions
- Focus on key facts, insights, or information
- Write in the same language as the page content
- Be specific and detailed

Respond ONLY with valid JSON in this exact format:
{
  "pageTitle": "Title of the page",
  "blocks": [
    {
      "title": "Block title here",
      "content": "Detailed content extracted from page...",
      "category": "Category Name",
      "priority": 75
    }
  ]
}`;

        const result = await aiProvider.generateResponse([{ role: "user", content: prompt }], "You are a knowledge extraction expert. Return only valid JSON.");
        const responseText = result.text;

        // Parse JSON from response
        let parsed;
        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                parsed = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error("No JSON found in response");
            }
        } catch (parseError) {
            console.error("JSON parse error:", parseError);
            return NextResponse.json({
                error: "AI response parsing failed"
            }, { status: 500 });
        }

        // Validate and clean blocks
        if (!parsed.blocks || !Array.isArray(parsed.blocks)) {
            return NextResponse.json({
                error: "Invalid response format from AI"
            }, { status: 500 });
        }

        const cleanedBlocks = parsed.blocks
            .filter((block: any) => block.title && block.content)
            .map((block: any) => ({
                title: String(block.title).substring(0, 100),
                content: String(block.content).substring(0, 2000),
                category: String(block.category || "Web").substring(0, 50),
                priority: Math.min(100, Math.max(0, Number(block.priority) || 50)),
            }));

        return NextResponse.json({
            success: true,
            url,
            pageTitle: parsed.pageTitle || "Untitled",
            blocksGenerated: cleanedBlocks.length,
            blocks: cleanedBlocks,
        });

    } catch (error: any) {
        console.error("URL import error:", error);
        return NextResponse.json({
            error: error.message || "Import failed"
        }, { status: 500 });
    }
}

// Basic HTML to text extraction
function extractTextFromHTML(html: string): string {
    // Remove scripts and styles
    let text = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, "");

    // Remove HTML tags but keep content
    text = text.replace(/<[^>]+>/g, " ");

    // Decode HTML entities
    text = text
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");

    // Clean up whitespace
    text = text.replace(/\s+/g, " ").trim();

    return text;
}

