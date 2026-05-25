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
            <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 transition-colors duration-300">
                {/* Decorative Background */}
                <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                    {/* Gradient Orbs */}
                    <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-gradient-to-br from-blue-400/20 to-indigo-500/20 dark:from-blue-500/10 dark:to-indigo-500/10 blur-3xl" />
                    <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-purple-400/15 to-pink-500/15 dark:from-purple-500/10 dark:to-pink-500/10 blur-3xl" />
                    <div className="absolute bottom-0 right-1/3 w-72 h-72 rounded-full bg-gradient-to-br from-cyan-400/15 to-blue-500/15 dark:from-cyan-500/10 dark:to-cyan-500/10 blur-3xl" />

                    {/* Grid Pattern */}
                    <div
                        className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
                        style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                        }}
                    />
                </div>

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


