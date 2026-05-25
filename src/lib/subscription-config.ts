
export type SubscriptionTier = "free" | "pro" | "proplus" | "enterprise";

export interface SubscriptionInfo {
    isPremium: boolean;
    tier: SubscriptionTier;
    expiresAt: Date | null;
}

// Premium feature list
export const PREMIUM_FEATURES = {
    // Analytics features
    analytics30Days: ["pro", "enterprise"],
    analytics90Days: ["pro", "enterprise"],
    linkClickDetails: ["pro", "enterprise"],
    countryStats: ["pro", "enterprise"],
    recentVisitors: ["pro", "enterprise"],

    // Other premium features
    customDomain: ["enterprise"],
    apiAccess: ["enterprise"],
    prioritySupport: ["pro", "enterprise"],
} as const;

export const PLAN_LIMITS = {
    free: {
        maxSchools: 2,
        maxJobs: 2,
        maxLinks: 5,
        maxKnowledgeBlocks: 3,
        maxSkills: 5,
    },
    pro: {
        maxSchools: Infinity,
        maxJobs: Infinity,
        maxLinks: Infinity,
        maxKnowledgeBlocks: Infinity,
        maxSkills: Infinity,
    },
    proplus: {
        maxSchools: Infinity,
        maxJobs: Infinity,
        maxLinks: Infinity,
        maxKnowledgeBlocks: Infinity,
        maxSkills: Infinity,
    },
    enterprise: {
        maxSchools: Infinity,
        maxJobs: Infinity,
        maxLinks: Infinity,
        maxKnowledgeBlocks: Infinity,
        maxSkills: Infinity,
    },
} as const;

export type PremiumFeature = keyof typeof PREMIUM_FEATURES;

/**
 * Get subscription tier display info
 */
export function getTierInfo(tier: SubscriptionTier) {
    const tiers = {
        free: {
            name: "Free",
            color: "zinc",
            badge: "Free Plan",
            features: ["7-day analytics", "5 links", "AI Chat", "Basic themes"],
        },
        pro: {
            name: "Pro",
            color: "indigo",
            badge: "Pro",
            features: [
                "90-day analytics",
                "Unlimited links",
                "Link click tracking",
                "Country statistics",
                "Priority support",
                "All themes",
            ],
        },
        proplus: {
            name: "Pro Plus",
            color: "purple",
            badge: "Pro Plus",
            features: [
                "Everything in Pro",
                "Ultra-premium themes",
                "Advanced AI Hub controls",
                "Priority support+",
            ],
        },
        enterprise: {
            name: "Enterprise",
            color: "amber",
            badge: "Enterprise",
            features: [
                "Everything in Pro Plus",
                "Custom domain",
                "API access",
                "White-label options",
                "24/7 support",
            ],
        },
    };

    return tiers[tier];
}

