"use server";

import prisma from "@/lib/db";
import { checkAdminAuth } from "./admin-auth";
import { revalidatePath } from "next/cache";
import { type LimitsSettings } from "@/lib/limits";

export async function getGlobalSettings() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    let settings = await prisma.settings.findUnique({
        where: { id: "global" }
    });

    if (!settings) {
        settings = await prisma.settings.create({
            data: { id: "global" }
        });
    }

    return {
        ...settings,
        disabledThemes: (() => {
            try {
                const parsed = JSON.parse(settings.disabledThemes || "{}");
                if (Array.isArray(parsed)) {
                    const obj: Record<string, any> = {};
                    parsed.forEach(id => { obj[id] = { isDisabled: true }; });
                    return obj;
                }
                return parsed;
            } catch { return {}; }
        })()
    };
}

export async function getLimitsSettings(): Promise<LimitsSettings> {
    const settings = await prisma.settings.findUnique({
        where: { id: "global" }
    });

    if (!settings) {
        // Return defaults
        return {
            freeLinksLimit: 5,
            proLinksLimit: 50,
            proPlusLinksLimit: -1,
            freeKnowledgeLimit: 3,
            proKnowledgeLimit: 20,
            proPlusKnowledgeLimit: -1,
            freeAppointmentsLimit: 2,
            proAppointmentsLimit: 20,
            proPlusAppointmentsLimit: -1,
            freeApiKeyLimit: 0,
            proApiKeyLimit: 3,
            proPlusApiKeyLimit: 10,
            freeAiHubLimit: 5,
            proAiHubLimit: 50,
            proPlusAiHubLimit: -1,
            widgetsEnabled: true,
            widgetsPremiumOnly: false,
        };
    }

    return {
        freeLinksLimit: settings.freeLinksLimit,
        proLinksLimit: settings.proLinksLimit,
        proPlusLinksLimit: settings.proPlusLinksLimit,
        freeKnowledgeLimit: settings.freeKnowledgeLimit,
        proKnowledgeLimit: settings.proKnowledgeLimit,
        proPlusKnowledgeLimit: settings.proPlusKnowledgeLimit,
        freeAppointmentsLimit: settings.freeAppointmentsLimit,
        proAppointmentsLimit: settings.proAppointmentsLimit,
        proPlusAppointmentsLimit: settings.proPlusAppointmentsLimit,
        freeApiKeyLimit: settings.freeApiKeyLimit,
        proApiKeyLimit: settings.proApiKeyLimit,
        proPlusApiKeyLimit: settings.proPlusApiKeyLimit,
        freeAiHubLimit: settings.freeAiHubLimit,
        proAiHubLimit: settings.proAiHubLimit,
        proPlusAiHubLimit: settings.proPlusAiHubLimit,
        widgetsEnabled: settings.widgetsEnabled,
        widgetsPremiumOnly: settings.widgetsPremiumOnly,
    };
}

export async function updateGlobalSettings(data: {
    disabledThemes?: string[];
    // Links
    freeLinksLimit?: number;
    proLinksLimit?: number;
    proPlusLinksLimit?: number;
    // Knowledge
    freeKnowledgeLimit?: number;
    proKnowledgeLimit?: number;
    proPlusKnowledgeLimit?: number;
    // Appointments
    freeAppointmentsLimit?: number;
    proAppointmentsLimit?: number;
    proPlusAppointmentsLimit?: number;
    // API Keys
    freeApiKeyLimit?: number;
    proApiKeyLimit?: number;
    proPlusApiKeyLimit?: number;
    // AI Hub
    freeAiHubLimit?: number;
    proAiHubLimit?: number;
    proPlusAiHubLimit?: number;
    // Widgets
    widgetsEnabled?: boolean;
    widgetsPremiumOnly?: boolean;
    // Maintenance
    isMaintenance?: boolean;
    maintenanceMsg?: string | null;
    // Languages
    enabledLanguages?: string; // JSON array string
}) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const updateData: any = { ...data };
    if (data.disabledThemes) {
        updateData.disabledThemes = JSON.stringify(data.disabledThemes);
    }

    const settings = await prisma.settings.upsert({
        where: { id: "global" },
        update: updateData,
        create: {
            id: "global",
            ...updateData,
            disabledThemes: updateData.disabledThemes || "[]"
        }
    });

    revalidatePath("/admin/control");
    return {
        ...settings,
        disabledThemes: JSON.parse(settings.disabledThemes || "{}")
    };
}

export async function toggleThemeStatus(themeId: string) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const settings = await getGlobalSettings();
    let themeConfigs = settings.disabledThemes as Record<string, any>;

    if (themeConfigs[themeId]?.isDisabled) {
        themeConfigs[themeId] = { ...themeConfigs[themeId], isDisabled: false };
    } else {
        themeConfigs[themeId] = { ...themeConfigs[themeId], isDisabled: true };
    }

    return await updateGlobalSettings({ disabledThemes: themeConfigs as any });
}

export async function updateThemeConfig(themeId: string, config: {
    forcedMode?: 'light' | 'dark' | null;
    minTier?: 'free' | 'pro' | 'proplus' | 'enterprise' | null;
    isFeatured?: boolean;
    isNew?: boolean;
    customCSS?: string | null;
}) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const settings = await getGlobalSettings();
    let themeConfigs = settings.disabledThemes as Record<string, any>;

    themeConfigs[themeId] = {
        ...(themeConfigs[themeId] || { isDisabled: false }),
        ...config
    };

    return await updateGlobalSettings({ disabledThemes: themeConfigs as any });
}

export async function getThemeUsageStats() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const stats = await prisma.profile.groupBy({
        by: ['designTemplate'],
        _count: {
            designTemplate: true
        }
    });

    // Transform into a Record<themeId, count>
    const result: Record<string, number> = {};
    stats.forEach((s: { designTemplate: string; _count: { designTemplate: number } }) => {
        result[s.designTemplate] = s._count.designTemplate;
    });

    return result;
}
