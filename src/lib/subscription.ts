"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import {
    type SubscriptionTier,
    type SubscriptionInfo,
    type PremiumFeature,
    PREMIUM_FEATURES
} from "./subscription-config";

// Removed re-exports to avoid confusion/bundler issues. Import types from subscription-config.ts directly.

/**
 * Get subscription info by user ID
 */
export async function getUserSubscriptionById(userId: string): Promise<SubscriptionInfo | null> {
    // Use raw query to avoid TypeScript issues with new fields
    const user = await prisma.user.findUnique({
        where: { id: userId },
    }) as {
        isPremium?: boolean;
        subscriptionType?: string;
        subscriptionEndsAt?: Date | null;
    } | null;

    if (!user) return null;

    // Check if subscription is still valid
    const isExpired = user.subscriptionEndsAt && new Date(user.subscriptionEndsAt) < new Date();

    // safe cast handling - if isPremium is true but no type, default to pro
    let tierValue = user.subscriptionType || "free";
    if (user.isPremium && (tierValue === "free" || !tierValue) && !isExpired) {
        tierValue = "pro";
    }

    return {
        isPremium: (user.isPremium ?? false) && !isExpired,
        tier: (isExpired ? "free" : tierValue) as SubscriptionTier,
        expiresAt: user.subscriptionEndsAt ?? null,
    };
}

/**
 * Get current user's subscription info
 */
export async function getUserSubscription(): Promise<SubscriptionInfo | null> {
    const session = await auth();
    if (!session?.user?.id) return null;
    return getUserSubscriptionById(session.user.id);
}

/**
 * Check if current user has access to a specific feature
 */
export async function canAccessFeature(feature: PremiumFeature): Promise<boolean> {
    const subscription = await getUserSubscription();
    if (!subscription) return false;

    const allowedTiers = PREMIUM_FEATURES[feature] as readonly string[];
    return allowedTiers.includes(subscription.tier);
}

/**
 * Check if user is premium (any paid tier)
 */
export async function isPremiumUser(): Promise<boolean> {
    const subscription = await getUserSubscription();
    return subscription?.isPremium ?? false;
}


