import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { GeminiProvider } from "@/lib/ai-providers";
import { decrypt } from "@/lib/encryption";
import { findChatProfile } from "@/lib/profile-access";

const aiProvider = new GeminiProvider();

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get("username");

        if (!username) {
            return NextResponse.json({ error: "Username required" }, { status: 400 });
        }

        const visible = await findChatProfile(username);
        if (!visible) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Get user's knowledge blocks
        const user = await prisma.user.findUnique({
            where: { id: visible.id },
            include: {
                profile: true,
                knowledgeBlocks: {
                    where: { isActive: true },
                    orderBy: { priority: "desc" },
                    take: 10,
                },
            },
        });

        if (!user || !user.profile) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // If no knowledge blocks, return default questions
        if (user.knowledgeBlocks.length === 0) {
            return NextResponse.json({
                questions: [
                    `${user.name || username} hakkında bilgi alabilir miyim?`,
                    "Hangi alanlarda uzman?",
                    "İletişim kurabilir miyim?",
                ],
            });
        }

        // Decrypt and prepare knowledge content
        const knowledgeContent = user.knowledgeBlocks
            .map((block: any) => `Title: ${block.title}\nCategory: ${block.category || "General"}\nContent: ${decrypt(block.content)}`)
            .join("\n\n");

        // Generate questions with Ollama
        const prompt = `Based on this person's knowledge base, generate 4 natural, conversational questions that a visitor might want to ask.

PROFILE:
Name: ${user.name || username}
Headline: ${user.profile.headline || ""}
Bio: ${user.profile.bio || ""}

KNOWLEDGE BASE:
${knowledgeContent}

Generate questions that:
1. Are relevant to the person's expertise and knowledge
2. Sound natural and conversational
3. Would help a visitor learn about this person
4. Are in Turkish if the content is in Turkish, English otherwise

Respond ONLY with a JSON array of 4 question strings:
["Question 1?", "Question 2?", "Question 3?", "Question 4?"]`;

        const result = await aiProvider.generateResponse([{ role: "user", content: prompt }], "You generate suggested questions. Return only a JSON array of strings.");
        const responseText = result.text;

        // Parse JSON array
        let questions: string[] = [];
        try {
            const jsonMatch = responseText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                questions = JSON.parse(jsonMatch[0]);
            }
        } catch {
            // Aşağıdaki yedek sorular kullanılır
        }
        if (!Array.isArray(questions) || questions.length === 0) {
            questions = [
                `${user.name || username} hakkında bilgi alabilir miyim?`,
                "Hangi projelerde çalışıyor?",
                "Uzmanlık alanları neler?",
                "Nasıl iletişime geçebilirim?",
            ];
        }

        return NextResponse.json({
            questions: questions.slice(0, 5),
        });

    } catch (error: any) {
        console.error("Suggested questions error:", error);
        return NextResponse.json({
            questions: [
                "Bu kişi hakkında bilgi alabilir miyim?",
                "Uzmanlık alanları neler?",
                "Nasıl iletişime geçebilirim?",
            ],
        });
    }
}

