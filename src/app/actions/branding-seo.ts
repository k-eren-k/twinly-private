"use server";

import prisma from "@/lib/db";
import { checkAdminAuth } from "./admin-auth";
import { revalidatePath } from "next/cache";

export async function getGlobalBranding() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    let settings = await prisma.settings.findUnique({
        where: { id: "global" }
    });

    if (!settings) {
        settings = await prisma.settings.create({
            data: { id: "global" }
        });
    }

    return settings;
}

export async function updateGlobalBranding(data: {
    logo1Url?: string;
    logo2Url?: string;
    logo3Url?: string;
    activeLogoSelect?: number;
    siteTitle?: string;
    siteDescription?: string;
    ogImage?: string;
    twitterImage?: string;
}) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const settings = await prisma.settings.upsert({
        where: { id: "global" },
        update: data,
        create: {
            id: "global",
            ...data
        }
    });

    revalidatePath("/admin/control");
    revalidatePath("/", "layout"); // Revalidate all pages to update branding/SEO
    return settings;
}

export async function getAllPageSettings() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    return await prisma.pageSettings.findMany({
        orderBy: { path: "asc" }
    });
}



export async function updatePageSettings(data: {
    id?: string;
    path: string;
    title?: string;
    description?: string;
    logoUrl?: string;
    ogImage?: string;
    twitterImage?: string;
}) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const { id, ...rest } = data;

    let result;
    if (id) {
        result = await prisma.pageSettings.update({
            where: { id },
            data: rest
        });
    } else {
        result = await prisma.pageSettings.upsert({
            where: { path: data.path },
            update: rest,
            create: rest
        });
    }

    revalidatePath(data.path);
    return result;
}

export async function deletePageSettings(id: string) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    await prisma.pageSettings.delete({
        where: { id }
    });
    revalidatePath("/admin/control");
}

export async function getGeoBrandings() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    return prisma.geoBranding.findMany({
        orderBy: { countryCode: 'asc' }
    });
}

export async function addGeoBranding(data: { countryCode: string; logoUrl: string }) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const settings = await prisma.settings.findUnique({ where: { id: "global" } });
    if (!settings) throw new Error("Global settings not found");

    const geo = await prisma.geoBranding.create({
        data: {
            countryCode: data.countryCode.toUpperCase(),
            logoUrl: data.logoUrl,
            settingsId: settings.id
        }
    });

    revalidatePath("/admin/control");
    return geo;
}

export async function removeGeoBranding(id: string) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    await prisma.geoBranding.delete({ where: { id } });
    revalidatePath("/admin/control");
}

export async function updateGeoBrandingSettings(enabled: boolean) {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");
    await prisma.settings.update({
        where: { id: "global" },
        data: { geoBrandingEnabled: enabled }
    });
    revalidatePath("/admin/control");
}

export async function resetSeoToDefaults() {
    if (!(await checkAdminAuth())) throw new Error("Unauthorized");

    const defaultTitle = "Twinly - AI Digital Twin Platform";
    const defaultDesc = "Create your AI digital twin with Twinly. Automate interactions, scale your presence, and engage with your audience 24/7 using advanced AI technology.";

    // You might want to upload a default banner to your storage and use its URL here
    // For now we'll assumes some defaults or keep existing if valid, 
    // but the prompt asked for "best SEO" defaults.

    await prisma.settings.update({
        where: { id: "global" },
        data: {
            siteTitle: defaultTitle,
            siteDescription: defaultDesc,
            // We keep existing images if they exist, or set to a placeholder if you have one
        }
    });

    revalidatePath("/admin/control");
    revalidatePath("/", "layout");
}
