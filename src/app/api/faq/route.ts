import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET - List FAQ items
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");
        const published = searchParams.get("published");

        const where: Record<string, unknown> = {};

        if (category && category !== "all") {
            where.category = category;
        }

        if (published === "true") {
            where.isPublished = true;
        }

        const faqItems = await prisma.fAQItem.findMany({
            where,
            orderBy: [
                { viewCount: "desc" },
                { createdAt: "desc" }
            ]
        });

        return NextResponse.json({ faqItems });
    } catch (error) {
        console.error("Error fetching FAQ items:", error);
        return NextResponse.json({ error: "Failed to fetch FAQ items" }, { status: 500 });
    }
}

// POST - Create new FAQ item
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { question, answer, category } = body;

        if (!question || !answer) {
            return NextResponse.json({ error: "Question and answer are required" }, { status: 400 });
        }

        const faqItem = await prisma.fAQItem.create({
            data: {
                question,
                answer,
                category: category || "general",
                isPublished: true
            }
        });

        return NextResponse.json({ faqItem }, { status: 201 });
    } catch (error) {
        console.error("Error creating FAQ item:", error);
        return NextResponse.json({ error: "Failed to create FAQ item" }, { status: 500 });
    }
}

// PATCH - Update FAQ item
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, question, answer, category, isPublished, helpfulCount, viewCount } = body;

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        const updateData: Record<string, unknown> = {};
        if (question !== undefined) updateData.question = question;
        if (answer !== undefined) updateData.answer = answer;
        if (category !== undefined) updateData.category = category;
        if (isPublished !== undefined) updateData.isPublished = isPublished;
        if (helpfulCount !== undefined) updateData.helpfulCount = helpfulCount;
        if (viewCount !== undefined) updateData.viewCount = viewCount;

        const faqItem = await prisma.fAQItem.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json({ faqItem });
    } catch (error) {
        console.error("Error updating FAQ item:", error);
        return NextResponse.json({ error: "Failed to update FAQ item" }, { status: 500 });
    }
}

// DELETE - Delete FAQ item
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        await prisma.fAQItem.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting FAQ item:", error);
        return NextResponse.json({ error: "Failed to delete FAQ item" }, { status: 500 });
    }
}

