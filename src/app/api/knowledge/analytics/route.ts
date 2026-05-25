import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get("username");

        // Either use provided username or get from session
        let targetUserId: string | null = null;

        if (username) {
            const user = await prisma.user.findUnique({
                where: { username },
                select: { id: true },
            });
            if (!user) {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }
            targetUserId = user.id;
        } else {
            const session = await auth();
            if (!session?.user?.id) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }
            targetUserId = session.user.id;
        }

        // Get user's username for ChatMessage queries
        const user = await prisma.user.findUnique({
            where: { id: targetUserId },
            select: { username: true },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Get chat messages for this profile
        const messages = await prisma.chatMessage.findMany({
            where: { profileUsername: user.username },
            orderBy: { createdAt: "desc" },
            take: 1000,
        });

        // Calculate analytics
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(todayStart);
        weekStart.setDate(weekStart.getDate() - 7);

        const totalQuestions = messages.length;
        const questionsToday = messages.filter((m: any) => new Date(m.createdAt) >= todayStart).length;
        const questionsThisWeek = messages.filter((m: any) => new Date(m.createdAt) >= weekStart).length;

        // Questions by day (last 7 days)
        const questionsByDay: Record<string, number> = {};
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const label = dayNames[d.getDay()];
            questionsByDay[label] = 0;
        }

        messages.forEach((m: any) => {
            const d = new Date(m.createdAt);
            if (d >= weekStart) {
                const label = dayNames[d.getDay()];
                if (questionsByDay[label] !== undefined) {
                    questionsByDay[label]++;
                }
            }
        });

        const dailyData = Object.entries(questionsByDay).map(([day, count]) => ({ day, count }));

        // Count helpful responses
        const helpfulCount = messages.filter((m: any) => m.helpful === true).length;
        const ratedCount = messages.filter((m: any) => m.helpful !== null).length;
        const satisfactionRate = ratedCount > 0 ? Math.round((helpfulCount / ratedCount) * 100) : 100;

        // Count by source
        const sourceCounts: Record<string, number> = {};
        messages.forEach((m: any) => {
            sourceCounts[m.source] = (sourceCounts[m.source] || 0) + 1;
        });
        const questionsBySource = Object.entries(sourceCounts).map(([source, count]: [string, number]) => ({
            source,
            count,
        }));

        // Top questions (group similar questions - simplified version)
        const questionCounts: Record<string, number> = {};
        messages.forEach((m: any) => {
            const q = m.question.toLowerCase().trim();
            if (q) questionCounts[q] = (questionCounts[q] || 0) + 1;
        });
        const topQuestions = Object.entries(questionCounts)
            .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
            .slice(0, 10)
            .map(([question, count]: [string, number]) => ({ question, count }));

        // Recent questions
        const recentQuestions = messages.slice(0, 10).map((m: any) => ({
            question: m.question,
            createdAt: m.createdAt.toISOString(),
            source: m.source,
        }));

        return NextResponse.json({
            totalQuestions,
            questionsToday,
            questionsThisWeek,
            averageResponseTime: 1.5, // seconds - placeholder as we don't track this yet
            satisfactionRate,
            topQuestions,
            questionsBySource,
            recentQuestions,
            questionsByDay: dailyData,
        });

    } catch (error: any) {
        console.error("Analytics error:", error);
        return NextResponse.json({
            totalQuestions: 0,
            questionsToday: 0,
            questionsThisWeek: 0,
            averageResponseTime: 0,
            satisfactionRate: 0,
            topQuestions: [],
            questionsBySource: [],
            recentQuestions: [],
        });
    }
}

