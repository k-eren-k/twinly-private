import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60; // Allow AI Chat Server Action up to 60s

import prisma from "@/lib/db";
import { PublicProfile } from "@/components/profile/PublicProfile";
import { PageTracker } from "@/components/analytics/PageTracker";
import { auth } from "@/lib/auth";
import { decrypt } from "@/lib/encryption";
import { TEMPLATES } from "@/lib/themes";

interface PageProps {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ preview?: string }>;
}

async function getPublicProfile(username: string) {
    const [user, settings] = await Promise.all([
        prisma.user.findUnique({
            where: { username: username.toLowerCase() },
            include: {
                profile: {
                    include: {
                        products: {
                            where: { isActive: true },
                            orderBy: { order: 'asc' }
                        }
                    }
                },
                knowledgeBlocks: {
                    where: { isActive: true },
                    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }]
                }
            },
        }),
        prisma.settings.findUnique({ where: { id: "global" } })
    ]);

    if (!user || !user.profile || !user.profile.isPublic) {
        return null;
    }

    let themeConfigs: Record<string, any> = {};
    try {
        const parsed = JSON.parse(settings?.disabledThemes || "{}");
        if (Array.isArray(parsed)) {
            parsed.forEach(id => { themeConfigs[id] = { isDisabled: true }; });
        } else {
            themeConfigs = parsed;
        }
    } catch (e) {
        console.error("Failed to parse themeConfigs", e);
    }

    let template = user.profile.designTemplate || "blockpixel";
    const currentThemeConfig = themeConfigs[template];

    if (currentThemeConfig?.isDisabled) {
        // Find eligible random themes based on tier
        const userTier = (user.subscriptionType as any) || 'free';
        const eligibleThemes = TEMPLATES.filter(t => {
            const isThemeDisabled = themeConfigs[t.id]?.isDisabled;
            if (isThemeDisabled) return false;

            const minTier = t.minTier || (t.isPremium || t.category === 'premium' ? 'pro' : 'free');
            const tiers = ["free", "pro", "proplus", "enterprise"];
            const userIndex = tiers.indexOf(userTier);
            const themeIndex = tiers.indexOf(minTier);

            return themeIndex <= userIndex;
        });

        if (eligibleThemes.length > 0) {
            const randomIndex = Math.floor(Math.random() * eligibleThemes.length);
            template = eligibleThemes[randomIndex].id;
        } else {
            template = "blockpixel";
        }
    }

    const forcedMode = themeConfigs[template]?.forcedMode || null;

    return {
        name: user.name || user.username,
        username: user.username,
        headline: user.profile.headline,
        bio: user.profile.bio,
        avatarUrl: user.profile.avatarUrl,
        links: user.profile.links ? JSON.parse(user.profile.links) : [],
        skills: user.profile.skills?.split(",").filter(Boolean) || [],
        theme: user.profile.theme || "blue",
        designTemplate: template,
        customCursor: user.profile.customCursor || undefined,
        spotifyConnected: user.profile.spotifyConnected || false,
        widgetSettings: user.profile.widgetSettings || null,
        // DÜZELTME: Hem description hem de imageUrl için null -> undefined dönüşümü
        products: user.profile.products.map((p: any) => ({
            ...p,
            description: p.description ?? undefined,
            imageUrl: p.imageUrl ?? undefined
        })) || [],
        knowledgeBlocks: user.knowledgeBlocks.map((kb: any) => ({
            ...kb,
            content: decrypt(kb.content)
        })) || [],
        forcedMode,
        customCSS: themeConfigs[template]?.customCSS || null,
        siteLogo: settings?.activeLogoSelect === 1
            ? (settings?.logo1Url || "/logo.png")
            : (settings?.activeLogoSelect === 2
                ? (settings?.logo2Url || "/logo.png")
                : (settings?.logo3Url || "/logo.png"))
    };
}

export async function generateMetadata({ params }: PageProps) {
    const { username } = await params;
    const profile = await getPublicProfile(username);

    if (!profile) {
        return { title: "Profile Not Found" };
    }

    return {
        title: `${profile.name} | Digital Twin`,
        description: profile.headline || profile.bio || `Connect with ${profile.name}`,
        icons: {
            icon: profile.avatarUrl ? [{ url: profile.avatarUrl }] : [{ url: profile.siteLogo || "/favicon.ico" }],
            shortcut: profile.avatarUrl || profile.siteLogo || "/favicon.ico",
            apple: profile.avatarUrl || profile.siteLogo || "/favicon.ico",
        },
        openGraph: {
            title: `${profile.name} | Digital Twin`,
            description: profile.headline || profile.bio || `Connect with ${profile.name}`,
            images: profile.avatarUrl ? [profile.avatarUrl] : [],
        },
    };
}

export default async function ProfilePage({ params, searchParams }: PageProps) {
    const { username } = await params;
    const { preview } = await searchParams;
    const profile = await getPublicProfile(username);

    if (!profile) {
        notFound();
    }

    // Security: Only allow preview if the logged-in user is the profile owner
    // This prevents users from sharing preview links with others
    let canPreview = false;

    if (preview) {
        const session = await auth();
        // Check if user is logged in AND is the profile owner
        if (session?.user?.username?.toLowerCase() === username.toLowerCase()) {
            canPreview = true;
        }
    }

    // If preview parameter is set AND user is authorized, override the designTemplate
    const profileWithPreview = (preview && canPreview)
        ? { ...profile, designTemplate: preview }
        : profile;

    // Generate JSON-LD Schema for Profile
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "mainEntity": {
            "@type": "Person",
            "name": profileWithPreview.name,
            "alternateName": profileWithPreview.username,
            "description": profileWithPreview.bio || profileWithPreview.headline,
            "image": profileWithPreview.avatarUrl,
            "sameAs": profileWithPreview.links?.map((link: any) => link.url) || []
        }
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* Track page view - only if not in preview mode */}
            {!(preview && canPreview) && <PageTracker username={username} />}
            <PublicProfile profile={profileWithPreview} />
        </>
    );
}