import { isAdminRequest } from "@/lib/admin-guard";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// POST - AI analyzes ticket and creates FAQ entry
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ ticketId: string }> }
) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { ticketId } = await params;

        // Get ticket with all messages
        const ticket = await prisma.supportTicket.findUnique({
            where: { id: ticketId },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" }
                }
            }
        });

        if (!ticket) {
            return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        }

        // Check if FAQ already exists for this ticket
        const existingFaq = await prisma.fAQItem.findUnique({
            where: { ticketId }
        });

        if (existingFaq) {
            return NextResponse.json({ error: "FAQ already exists for this ticket" }, { status: 400 });
        }

        // Format conversation for AI analysis
        const conversation = ticket.messages.map((m: any) =>
            `${m.isAdmin ? "Support Agent" : "User"}: ${m.content}`
        ).join("\n\n");

        // Use Gemini AI to generate FAQ
        const { GeminiProvider } = await import("@/lib/ai-providers");
        const geminiProvider = new GeminiProvider();

        const prompt = `Analyze this support ticket conversation and create a helpful FAQ entry.

TICKET SUBJECT: ${ticket.subject}
CATEGORY: ${ticket.category}

CONVERSATION:
${conversation}

Based on this conversation, generate a FAQ entry that will help other users with similar issues.

Respond in this exact JSON format:
{
    "question": "A clear, concise question that summarizes the user's issue",
    "answer": "A helpful, step-by-step answer based on how the issue was resolved",
    "category": "One of: getting-started, account, billing, technical, general"
}

Make the answer comprehensive but easy to understand. Include any important steps or information that helped resolve the issue. Output ONLY the JSON.`;

        const result = await geminiProvider.generateResponse([{ role: "user", content: prompt }]);
        const responseText = result.text;

        // Extract JSON from response (handling potential markdown blocks or prefix/suffix text)
        let cleanJson = responseText.trim();
        const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            cleanJson = jsonMatch[0];
        } else if (cleanJson.includes("```json")) {
            cleanJson = cleanJson.split("```json")[1].split("```")[0].trim();
        } else if (cleanJson.includes("```")) {
            cleanJson = cleanJson.split("```")[1].split("```")[0].trim();
        }

        const faqData = JSON.parse(cleanJson);

        // Create FAQ item
        const faqItem = await prisma.fAQItem.create({
            data: {
                question: faqData.question,
                answer: faqData.answer,
                category: faqData.category || ticket.category,
                ticketId: ticket.id,
                isPublished: true
            }
        });

        // Mark ticket as closed
        await prisma.supportTicket.update({
            where: { id: ticketId },
            data: { status: "closed" }
        });

        return NextResponse.json({ faqItem }, { status: 201 });
    } catch (error) {
        console.error("Error creating FAQ from ticket:", error);
        return NextResponse.json({ error: "Failed to create FAQ" }, { status: 500 });
    }
}
