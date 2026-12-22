import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/dashboard/layout/DashboardNav";
import prisma from "@/lib/db";
import { LanguageProvider } from "@/components/LanguageProvider";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
import { defaultWidgetSettings, type WidgetSettings, type Product } from "@/lib/widget-types";

import { cookies } from "next/headers";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    const cookieStore = await cookies();
    const country = cookieStore.get("NEXT_LOCALE_COUNTRY")?.value?.toUpperCase();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    // Fetch user's premium status and profile info
    const [user, globalSettings] = await Promise.all([
        prisma.user.findUnique({
            where: { id: session.user.id },
            include: {
                profile: {
                    include: {
                        products: {
                            where: { isActive: true },
                            orderBy: { order: 'asc' }
                        }
                    }
                }
            },
        }),
        prisma.settings.findUnique({
            where: { id: "global" },
            include: { geoBrandings: true }
        })
    ]);

    let activeLogo = (globalSettings as any)?.activeLogoSelect === 1
        ? (globalSettings?.logo1Url || "/logo.png")
        : ((globalSettings as any)?.activeLogoSelect === 2
            ? (globalSettings?.logo2Url || "/logo.png")
            : (globalSettings?.logo3Url || "/logo.png"));

    if (globalSettings?.geoBrandingEnabled && country && (globalSettings as any).geoBrandings?.length > 0) {
        const geoLogo = (globalSettings as any).geoBrandings.find((g: any) => g.countryCode === country);
        if (geoLogo) {
            activeLogo = geoLogo.logoUrl;
        }
    }

    const widgetSettings: WidgetSettings = user?.profile?.widgetSettings && user.profile.widgetSettings.trim() !== ""
        ? { ...defaultWidgetSettings, ...JSON.parse(user.profile.widgetSettings) }
        : defaultWidgetSettings;

    const sanitizedProducts: Product[] = (user?.profile?.products || []).map((p: any) => ({
        ...p,
        description: p.description || undefined,
        imageUrl: p.imageUrl || undefined,
    }));

    const userWithPremium = {
        ...session.user,
        isPremium: user?.isPremium ?? false,
        isAdmin: user?.isAdmin ?? false,
        tier: user?.subscriptionType ?? "free",
        avatarUrl: user?.profile?.avatarUrl ?? null,
        designTemplate: user?.profile?.designTemplate ?? "blockpixel",
        customCursor: user?.profile?.customCursor ?? "auto",
        widgetSettings,
        products: sanitizedProducts,
        siteLogo: activeLogo
    };

    return (
        <LanguageProvider>
            <div className="min-h-screen bg-background transition-colors duration-300">
                <DashboardNav user={userWithPremium} />
                <main className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">
                    <OnboardingProvider>
                        {children}
                    </OnboardingProvider>
                </main>
            </div>
        </LanguageProvider>
    );
}


