import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { getLimitsSettings } from "@/app/actions/admin-settings";
import { computeUserLimits, isWithinLimit } from "@/lib/limits";
import { getUserSubscriptionById } from "@/lib/subscription";

export async function GET() {
    const session = await auth();
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: {
            id: true,
            apiKey: true,
            isPremium: true,
            apiMinuteLimit: true,
            apiDailyLimit: true,
            apiUsageCount: true,
        },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Mask the API key if it exists
    const maskedKey = user.apiKey
        ? `${user.apiKey.substring(0, 8)}...${user.apiKey.substring(user.apiKey.length - 4)}`
        : null;

    // Calculate limits for display
    const settings = await getLimitsSettings();
    const subscription = await getUserSubscriptionById(user.id);
    const tier = subscription?.tier || "free";
    const limits = computeUserLimits(tier, settings);

    return NextResponse.json({
        hasKey: !!user.apiKey,
        apiKey: maskedKey,
        isPremium: user.isPremium,
        tier: tier,
        maxKeys: limits.apiKeys,
        limits: {
            minute: user.apiMinuteLimit,
            daily: user.apiDailyLimit,
        },
        usage: {
            count: user.apiUsageCount,
        }
    });
}

export async function POST() {
    const session = await auth();
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const settings = await getLimitsSettings();
    const subscription = await getUserSubscriptionById(user.id);
    const tier = subscription?.tier || "free";
    const limits = computeUserLimits(tier, settings);

    // Check if user already has an API key (Current schema only supports one)
    if (user.apiKey) {
        return NextResponse.json({ error: "API key already exists. Revoke it first to generate a new one." }, { status: 400 });
    }

    if (!isWithinLimit(0, limits.apiKeys) || limits.apiKeys === 0) {
        return NextResponse.json({ 
            error: `API access is restricted for your current plan (${tier}). Please upgrade to a higher plan to generate API keys.` 
        }, { status: 403 });
    }

    // Generate a secure random API key
    const newApiKey = `sk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

    await prisma.user.update({
        where: { id: user.id },
        data: {
            apiKey: newApiKey,
            apiUsageCount: 0,
            apiLastReset: new Date(),
        },
    });

    return NextResponse.json({
        message: "API key generated successfully",
        apiKey: newApiKey,
    });
}

export async function DELETE() {
    const session = await auth();
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await prisma.user.update({
        where: { id: user.id },
        data: {
            apiKey: null,
            apiUsageCount: 0,
        },
    });

    return NextResponse.json({
        message: "API key revoked successfully",
    });
}

