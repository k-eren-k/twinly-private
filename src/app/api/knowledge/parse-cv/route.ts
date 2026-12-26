import { NextRequest, NextResponse } from "next/server";
export const maxDuration = 60; // Allow up to 60s for AI CV parsing on Vercel
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { parseDocumentText } from "@/lib/document-text";
import { GeminiProvider, OpenAIProvider, OllamaProvider, ChatMessage } from "@/lib/ai-providers";
import { AI_CONFIG } from "@/lib/ai-config";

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

        // Check file size (max 10MB for CV)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: "File size exceeds 10MB limit" }, { status: 400 });
        }

        // Determine content type and extract text
        let content = "";
        const fileName = file.name.toLowerCase();

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        content = await parseDocumentText(buffer, fileName);

        content = content.trim();
        if (content.length < 50) {
            return NextResponse.json({ error: "CV content too short or unreadable." }, { status: 400 });
        }

        // Analyze with AI
        const prompt = `You are a strict CV parser. You MUST output ONLY a valid JSON object. Do not include any other text, no intro, no outro, no markdown fences.
EXTRACT ACTUAL DATA FROM THE CV TEXT. DO NOT USE PLACEHOLDER VALUES like "Jane Doe" or "Acme". If a field is missing, use null or [].

Required JSON structure (populate with real data):
{
  "profileData": {
    "name": "actual name from CV",
    "headline": "actual job title from CV",
    "bio": "actual summary from CV",
    "contactEmail": "actual email from CV or null",
    "phone": "actual phone from CV or null",
    "location": "actual location from CV or null",
    "website": "actual website URL from CV or null",
    "skills": ["actual", "skills", "from", "CV"],
    "languages": ["actual languages"],
    "education": [{"school": "actual school", "degree": "actual degree"}],
    "workHistory": [{"company": "actual company", "role": "actual role", "startYear": "actual year", "endYear": "actual year"}],
    "links": []
  },
  "knowledgeBlocks": [
    {"title": "actual key project or insight", "content": "actual brief summary of achievement", "category": "Experience", "priority": 50}
  ]
}

Parse this CV text into that exact JSON structure:
${content.substring(0, 20000)}
`;

        // Initialize Providers. Prioritize Gemini.
        const allProviders = [new GeminiProvider(), new OpenAIProvider(), new OllamaProvider()];
        const providers = [
            ...allProviders.filter(p => p.name === 'Gemini'),
            ...allProviders.filter(p => p.name !== 'Gemini')
        ];

        let parsed: any = null;
        let lastError: any;

        const chatMessages: ChatMessage[] = [
            { role: "user", content: prompt }
        ];

        function tryParseJSON(text: string) {
            if (!text) return null;
            let cleaned = text.trim();
            
            // 1. Check for markdown blocks
            const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
            if (jsonMatch) cleaned = jsonMatch[1].trim();
            
            // 2. Locate the outermost braces
            const firstBrace = cleaned.indexOf('{');
            const lastBrace = cleaned.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                cleaned = cleaned.substring(firstBrace, lastBrace + 1);
            }

            // 3. Attempt standard parse
            try { 
                const parsed = JSON.parse(cleaned); 
                if (parsed && (parsed.profileData || parsed.name || parsed.skills)) return parsed;
            } catch (e) {}

            // 4. Brute force repair common issues
            try {
                // Remove potential trailing commas
                const repaired = cleaned
                    .replace(/,\s*}/g, '}')
                    .replace(/,\s*\]/g, ']')
                    // Handle unescaped newlines in strings (common in AI responses)
                    .replace(/\n/g, '\\n')
                    // But wait, that might break valid JSON structure. Let's be more careful.
                    ;
                
                // Try again with a simpler repair
                const simpleRepair = cleaned.replace(/\n/g, ' ').replace(/\r/g, '');
                const step2 = simpleRepair.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
                const parsed = JSON.parse(step2);
                if (parsed) return parsed;
            } catch (e2) {}

            return null;
        }

        // Try providers in sequence
        for (const provider of providers) {
            try {
                console.log(`[CV Parser] Trying provider: ${provider.name}...`);
                const response = await provider.generateResponse(chatMessages, "You are a specialized CV/Resume parser. Return only JSON.");

                if (response && response.text) {
                    const maybe = tryParseJSON(response.text);
                if (maybe) {
                    parsed = maybe;
                    console.log(`[CV Parser] Success with provider: ${provider.name}`);
                    break;
                } else {
                    console.warn(`[CV Parser] Provider ${provider.name} returned invalid JSON. Raw response:`, response.text?.substring(0, 500));
                    lastError = new Error(`AI provider ${provider.name} returned an invalid format. Please try again.`);
                }
                }
            } catch (error: any) {
                console.warn(`[CV Parser] Provider ${provider.name} failed:`, String(error?.message || error));
                lastError = error;
            }
        }

        if (!parsed) {
            console.error("[CV Parser] All providers failed to parse CV.");
            return NextResponse.json({
                error: lastError?.message || "All AI providers failed to parse this CV. Please check your AI settings or Ollama connection."
            }, { status: 500 });
        }

        // Clean and validate the parsed data
        const rawProfile = parsed.profileData || parsed;
        const profileData = {
            name: rawProfile.name || null,
            headline: rawProfile.headline?.substring(0, 150) || null,
            bio: rawProfile.bio?.substring(0, 2000) || null,
            contactEmail: rawProfile.contactEmail || null,
            phone: rawProfile.phone || null,
            location: rawProfile.location || null,
            website: rawProfile.website || null,
            skills: Array.isArray(rawProfile.skills) ? rawProfile.skills.slice(0, 20) : [],
            languages: Array.isArray(rawProfile.languages) ? rawProfile.languages : [],
            education: Array.isArray(rawProfile.education) ? rawProfile.education.slice(0, 5) : [],
            workHistory: Array.isArray(rawProfile.workHistory) ? rawProfile.workHistory.slice(0, 10) : [],
            links: Array.isArray(rawProfile.links) ? rawProfile.links.slice(0, 10) : [],
        };

        const knowledgeBlocks = Array.isArray(parsed.knowledgeBlocks) ? parsed.knowledgeBlocks : [];

        return NextResponse.json({
            success: true,
            fileName: file.name,
            profileData,
            knowledgeBlocks,
        });

    } catch (error: any) {
        console.error("CV parse error:", error);
        return NextResponse.json({
            error: error.message || "CV parsing failed"
        }, { status: 500 });
    }
}

// Apply parsed CV data to profile
export async function PUT(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profileData = await request.json();

        // Update user name
        if (profileData.name) {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { name: profileData.name },
            });
        }

        // Update profile
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                headline: profileData.headline || "",
                bio: profileData.bio || "",
                contactEmail: profileData.contactEmail || null,
                phone: profileData.phone || null,
                location: profileData.location || null,
                website: profileData.website || null,
                skills: profileData.skills?.join(",") || null,
                languages: JSON.stringify(profileData.languages || []),
                education: JSON.stringify(profileData.education || []),
                workHistory: JSON.stringify(profileData.workHistory || []),
                links: JSON.stringify(profileData.links || []),
            },
            update: {
                headline: profileData.headline || undefined,
                bio: profileData.bio || undefined,
                contactEmail: profileData.contactEmail || undefined,
                phone: profileData.phone || undefined,
                location: profileData.location || undefined,
                website: profileData.website || undefined,
                skills: profileData.skills?.join(",") || undefined,
                languages: profileData.languages ? JSON.stringify(profileData.languages) : undefined,
                education: profileData.education ? JSON.stringify(profileData.education) : undefined,
                workHistory: profileData.workHistory ? JSON.stringify(profileData.workHistory) : undefined,
                links: profileData.links ? JSON.stringify(profileData.links) : undefined,
            },
        });

        // Add knowledge blocks if present
        if (Array.isArray(profileData.knowledgeBlocks) && profileData.knowledgeBlocks.length > 0) {
            const { encrypt } = await import("@/lib/encryption");
            await prisma.knowledgeBlock.createMany({
                data: profileData.knowledgeBlocks.map((kb: any) => ({
                    userId: session.user.id,
                    title: kb.title || "Untitled Insight",
                    content: encrypt(kb.content || ""),
                    category: kb.category || "General",
                    priority: kb.priority || 50,
                    isActive: true,
                    blockType: "text",
                })),
            });
        }

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error("Profile update error:", error);
        return NextResponse.json({
            error: error.message || "Failed to update profile"
        }, { status: 500 });
    }
}

