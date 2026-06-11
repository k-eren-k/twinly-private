import prisma from "@/lib/db";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";

export type BrandingSettings = {
    logoUrl: string;
    siteTitle: string;
    siteDescription: string;
    country: string | null;
    isMaintenance: boolean;
    maintenanceMsg: string | null;
};

export async function getEffectiveBranding(): Promise<BrandingSettings> {
    const cookieStore = await cookies();
    const country = cookieStore.get("NEXT_LOCALE_COUNTRY")?.value?.toUpperCase() || null;

    let settings = null;
    if (prisma) {
        try {
            settings = await prisma.settings.findUnique({
                where: { id: "global" },
                include: { geoBrandings: true }
            });
        } catch (e) {
            // Only warn, not error — this is expected in local dev without a DB
            console.warn("Database connection failed during branding fetch, using defaults.");
        }
    }

    const siteTitle = settings?.siteTitle || "Twinly | Your Personal AI Twin & Digital Presence";
    const siteDescription = settings?.siteDescription || "Twinly provides personal presence infrastructure for the digital age. Create your AI Twin with Twinly to automate, interact, and scale your digital presence.";

    let logoUrl = settings?.activeLogoSelect === 1
        ? (settings?.logo1Url || "/logo.png")
        : (settings?.activeLogoSelect === 2
            ? (settings?.logo2Url || "/logo.png")
            : (settings?.logo3Url || "/logo.png"));

    if (settings?.geoBrandingEnabled && country && settings.geoBrandings.length > 0) {
        const geoLogo = settings.geoBrandings.find((g: any) => g.countryCode === country);
        if (geoLogo) {
            logoUrl = geoLogo.logoUrl;
        }
    }

    return {
        logoUrl,
        siteTitle,
        siteDescription,
        country,
        isMaintenance: settings?.isMaintenance || false,
        maintenanceMsg: settings?.maintenanceMsg || null
    };
}
