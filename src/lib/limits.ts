// Limits System - Server-side only utility for fetching resource limits
// Do NOT import prisma directly in client components

export interface LimitsSettings {
    // Links
    freeLinksLimit: number;
    proLinksLimit: number;
    proPlusLinksLimit: number;
    // Knowledge
    freeKnowledgeLimit: number;
    proKnowledgeLimit: number;
    proPlusKnowledgeLimit: number;
    // Appointments
    freeAppointmentsLimit: number;
    proAppointmentsLimit: number;
    proPlusAppointmentsLimit: number;
    // API Keys
    freeApiKeyLimit: number;
    proApiKeyLimit: number;
    proPlusApiKeyLimit: number;
    // AI Hub
    freeAiHubLimit: number;
    proAiHubLimit: number;
    proPlusAiHubLimit: number;
    // Widgets
    widgetsEnabled: boolean;
    widgetsPremiumOnly: boolean;
}

export interface ResourceLimits {
    links: number;       // -1 = unlimited
    knowledge: number;
    appointments: number;
    apiKeys: number;
    aiHub: number;
    widgetsEnabled: boolean;
    widgetsPremiumOnly: boolean;
}

const DEFAULT_SETTINGS: LimitsSettings = {
    freeLinksLimit: 5,
    proLinksLimit: 50,
    proPlusLinksLimit: -1,
    freeKnowledgeLimit: 3,
    proKnowledgeLimit: 20,
    proPlusKnowledgeLimit: -1,
    freeAppointmentsLimit: 2,
    proAppointmentsLimit: 20,
    proPlusAppointmentsLimit: -1,
    freeApiKeyLimit: 1,
    proApiKeyLimit: 3,
    proPlusApiKeyLimit: 10,
    freeAiHubLimit: 5,
    proAiHubLimit: 50,
    proPlusAiHubLimit: -1,
    widgetsEnabled: true,
    widgetsPremiumOnly: false,
};

/**
 * Computes user-specific limits based on their subscription tier.
 * This is a pure function that doesn't require database access.
 */
export function computeUserLimits(tier: string, settings?: Partial<LimitsSettings>): ResourceLimits {
    const s = { ...DEFAULT_SETTINGS, ...settings };

    if (tier === "proplus" || tier === "enterprise") {
        return {
            links: s.proPlusLinksLimit,
            knowledge: s.proPlusKnowledgeLimit,
            appointments: s.proPlusAppointmentsLimit,
            apiKeys: s.proPlusApiKeyLimit,
            aiHub: s.proPlusAiHubLimit,
            widgetsEnabled: s.widgetsEnabled,
            widgetsPremiumOnly: s.widgetsPremiumOnly,
        };
    }

    if (tier === "pro") {
        return {
            links: s.proLinksLimit,
            knowledge: s.proKnowledgeLimit,
            appointments: s.proAppointmentsLimit,
            apiKeys: s.proApiKeyLimit,
            aiHub: s.proAiHubLimit,
            widgetsEnabled: s.widgetsEnabled,
            widgetsPremiumOnly: s.widgetsPremiumOnly,
        };
    }

    // Free tier
    return {
        links: s.freeLinksLimit,
        knowledge: s.freeKnowledgeLimit,
        appointments: s.freeAppointmentsLimit,
        apiKeys: s.freeApiKeyLimit,
        aiHub: s.freeAiHubLimit,
        widgetsEnabled: s.widgetsEnabled,
        widgetsPremiumOnly: s.widgetsPremiumOnly,
    };
}

/**
 * Helper to check if a limit allows more items
 * @param current Current count of items
 * @param limit The limit (-1 = unlimited)
 */
export function isWithinLimit(current: number, limit: number): boolean {
    if (limit === -1) return true; // Unlimited
    return current < limit;
}

export { DEFAULT_SETTINGS };
