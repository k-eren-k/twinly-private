"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { getUserSubscriptionById } from "@/lib/subscription";
import { computeUserLimits, isWithinLimit } from "@/lib/limits";
import { getLimitsSettings } from "@/app/actions/admin-settings";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { encrypt, decrypt } from "@/lib/encryption";
import { cleanBlocks } from "@/lib/knowledge-import";
import { type WidgetSettings, defaultWidgetSettings } from "@/lib/widget-types";

// Helper to get efficient limits
async function getUserLimitsInternal(userId: string) {
    const [subscription, settings] = await Promise.all([
        getUserSubscriptionById(userId),
        getLimitsSettings()
    ]);
    const tier = subscription?.tier || "free";
    return computeUserLimits(tier, settings);
}

const profileSchema = z.object({
    name: z.string().min(2),
    headline: z.string().max(150).optional(),
    bio: z.string().max(2000).optional(),
    avatarUrl: z.string().optional().or(z.literal("")),
    links: z.array(z.object({
        title: z.string(),
        url: z.string().url(),
        icon: z.string().optional(),
    })).optional(),
    skills: z.array(z.string()).optional(),
    isPublic: z.boolean().optional(),
    theme: z.string().optional(),
    designTemplate: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
    customCursor: z.string().optional(),
    widgetOrder: z.array(z.string()).optional(),
    // New contact fields
    contactEmail: z.string().email().optional().or(z.literal("")),
    phone: z.string().max(20).optional(),
    location: z.string().max(100).optional(),
    website: z.string().max(200).optional().or(z.literal("")),
    // New personal fields
    birthDate: z.string().optional(),
    languages: z.array(z.string()).optional(),
    // Experience fields
    education: z.array(z.object({
        school: z.string(),
        degree: z.string(),
        field: z.string().optional(),
        startYear: z.string().optional(),
        endYear: z.string().optional(),
    })).optional(),
    workHistory: z.array(z.object({
        company: z.string(),
        role: z.string(),
        startYear: z.string().optional(),
        endYear: z.string().optional(),
        description: z.string().optional(),
    })).optional(),
});


const linksSchema = z.array(z.object({
    title: z.string().min(1, "Title is required"),
    url: z.string().url("Valid URL required"),
    icon: z.string().optional(),
}));

const knowledgeBlockSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(1).max(100),
    content: z.string().min(1).max(5000),
    category: z.string().max(50).optional(),
    priority: z.number().min(0).max(100).default(0),
    isActive: z.boolean().default(true),
    blockType: z.enum(["text", "code", "bookmark", "image", "chart", "json"]).default("text"),
    metadata: z.string().optional(), // JSON string for type-specific data
});

const productSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1),
    description: z.string().optional(),
    price: z.number().min(0),
    currency: z.string().default("USD"),
    imageUrl: z.string().optional(),
    buyUrl: z.string().url(),
    isActive: z.boolean().default(true),
    order: z.number().default(0),
});

const productsSchema = z.array(productSchema);

export async function updateProfile(data: z.infer<typeof profileSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = profileSchema.safeParse(data);
    if (!parsed.success) {
        console.error("Profile validation failed:", parsed.error.format());
        return {
            success: false,
            error: `Validation error: ${parsed.error.issues[0].message} (${parsed.error.issues[0].path.join(".")})`
        };
    }

    console.log("updateProfile called for user:", session.user.id, "with data:", parsed.data);

    try {
        const limits = await getUserLimitsInternal(session.user.id);

        // Education Limit (Uses Appointments limit logic for now, or new schema?)
        // Wait, schema has freeAppointmentsLimit but not explicit "education"/"jobs" limit.
        // User asked for "Appointments" limit (Randevular), but also "free/pro/proplus limits".
        // The previous code mapped Schools/Jobs to fixed numbers. Providing reasonably high defaults based on tier for now as they weren't in the specific new schema request, 
        // OR we can map them to one of the new limits if appropriate. 
        // Let's keep the hardcoded check for Schools/Jobs for now but derived from tier, OR use a generous default since the user didn't ask to limit these specifically in the new schema.
        // Actually, let's map "Appointments" to `appointments` limit.
        // But Education/WorkHistory are different. Let's rely on standard logic for those:
        // Free: 2, Pro: 20, ProPlus: Unlimited (similar to Appointments)

        const tier = (await getUserSubscriptionById(session.user.id))?.tier || "free";
        const educationLimit = tier === "free" ? 2 : (tier === "pro" ? 10 : 100);
        const workLimit = tier === "free" ? 2 : (tier === "pro" ? 10 : 100);
        const skillsLimit = tier === "free" ? 5 : (tier === "pro" ? 20 : 100);

        if (parsed.data.education && parsed.data.education.length > educationLimit) {
            return {
                success: false,
                error: `Your plan is limited to ${educationLimit} education entries. Upgrade for more.`
            };
        }

        if (parsed.data.workHistory && parsed.data.workHistory.length > workLimit) {
            return {
                success: false,
                error: `Your plan is limited to ${workLimit} work experiences. Upgrade for more.`
            };
        }

        if (parsed.data.links && !isWithinLimit(parsed.data.links.length, limits.links)) {
            return {
                success: false,
                error: `Your current plan is limited to ${limits.links} links. Please upgrade to add more.`
            };
        }

        if (parsed.data.skills && parsed.data.skills.length > skillsLimit) {
            return {
                success: false,
                error: `Your plan is limited to ${skillsLimit} skills. Upgrade for more.`
            };
        }

        // Update user name
        await prisma.user.update({
            where: { id: session.user.id },
            data: { name: parsed.data.name },
        });

        // Update profile
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                headline: parsed.data.headline || "",
                bio: parsed.data.bio || "",
                avatarUrl: parsed.data.avatarUrl || "",
                links: parsed.data.links ? JSON.stringify(parsed.data.links) : null,
                skills: parsed.data.skills ? parsed.data.skills.join(",") : null,
                isPublic: parsed.data.isPublic ?? true,
                theme: parsed.data.theme || "blue",
                designTemplate: parsed.data.designTemplate || "blockpixel",
                customCursor: parsed.data.customCursor || null,
                gender: parsed.data.gender || null,
                // New fields
                contactEmail: parsed.data.contactEmail || null,
                phone: parsed.data.phone || null,
                location: parsed.data.location || null,
                website: parsed.data.website || null,
                birthDate: parsed.data.birthDate || null,
                languages: parsed.data.languages ? JSON.stringify(parsed.data.languages) : null,
                education: parsed.data.education ? JSON.stringify(parsed.data.education) : null,
                workHistory: parsed.data.workHistory ? JSON.stringify(parsed.data.workHistory) : null,
                widgetOrder: parsed.data.widgetOrder ? JSON.stringify(parsed.data.widgetOrder) : null,
            },
            update: {
                headline: parsed.data.headline || "",
                bio: parsed.data.bio || "",
                avatarUrl: parsed.data.avatarUrl || "",
                links: parsed.data.links ? JSON.stringify(parsed.data.links) : undefined,
                skills: parsed.data.skills ? parsed.data.skills.join(",") : undefined,
                isPublic: parsed.data.isPublic ?? true,
                theme: parsed.data.theme || undefined,
                designTemplate: parsed.data.designTemplate || undefined,
                customCursor: parsed.data.customCursor || undefined,
                gender: parsed.data.gender || undefined,
                // New fields
                contactEmail: parsed.data.contactEmail || null,
                phone: parsed.data.phone || null,
                location: parsed.data.location || null,
                website: parsed.data.website || null,
                birthDate: parsed.data.birthDate || null,
                languages: parsed.data.languages ? JSON.stringify(parsed.data.languages) : undefined,
                education: parsed.data.education ? JSON.stringify(parsed.data.education) : undefined,
                workHistory: parsed.data.workHistory ? JSON.stringify(parsed.data.workHistory) : undefined,
                widgetOrder: parsed.data.widgetOrder ? JSON.stringify(parsed.data.widgetOrder) : undefined,
            },
        });

        revalidatePath("/dashboard", "layout");
        revalidatePath("/dashboard/profile");
        revalidatePath(`/${session.user.username}`);
        revalidatePath("/", "layout"); // Revalidate home page too as it might show profile info
        return { success: true };
    } catch (error) {
        console.error("Profile update error:", error);
        return { success: false, error: "An unexpected error occurred while saving your profile." };
    }
}

// Quick action to update only the design template
export async function updateDesignTemplate(templateId: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // Use upsert instead of update to handle cases where profile record doesn't exist yet
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                designTemplate: templateId,
            },
            update: {
                designTemplate: templateId,
            },
        });

        revalidatePath("/dashboard", "layout");
        revalidatePath("/dashboard/profile");
        revalidatePath(`/${session.user.username}`);
        return { success: true };
    } catch (error) {
        console.error("Template update error:", error);
        return { success: false, error: "Failed to update template" };
    }
}

export async function updateCustomCursor(cursor: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // Verify premium status for premium cursors if needed using getUserSubscription
        // For now trusting frontend but ideal to check subscription here too.

        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                customCursor: cursor,
            },
            update: {
                customCursor: cursor,
            },
        });

        revalidatePath("/dashboard/profile");
        revalidatePath(`/${session.user.username}`);
        return { success: true };
    } catch (error) {
        console.error("Cursor update error:", error);
        return { success: false, error: "Failed to update cursor" };
    }
}

export async function updateLinks(links: z.infer<typeof linksSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = linksSchema.safeParse(links);
    if (!parsed.success) {
        return { success: false, error: "Invalid links data" };
    }

    try {
        const limits = await getUserLimitsInternal(session.user.id);

        if (!isWithinLimit(parsed.data.length, limits.links)) {
            return {
                success: false,
                error: `Your current plan is limited to ${limits.links} links. Please upgrade to add more.`
            };
        }

        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                links: JSON.stringify(parsed.data),
            },
            update: {
                links: JSON.stringify(parsed.data),
            },
        });

        revalidatePath("/dashboard/links");
        revalidatePath("/dashboard/profile");
        revalidatePath("/dashboard/appointments");
        revalidatePath(`/${session.user.username}`);
        return { success: true };
    } catch (error) {
        console.error("Links update error:", error);
        return { success: false, error: "Failed to update links" };
    }
}

export async function getProfile() {
    const session = await auth();
    if (!session?.user?.id) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { profile: true },
    });

    if (!user) return null;

    const profile = user.profile;

    return {
        name: user.name || "",
        email: user.email,
        username: user.username,
        headline: profile?.headline || "",
        bio: profile?.bio || "",
        avatarUrl: profile?.avatarUrl || "",
        links: profile?.links ? JSON.parse(profile.links as string) : [],
        skills: profile?.skills ? profile.skills.split(",") : [],
        isPublic: profile?.isPublic ?? true,
        theme: profile?.theme || "blue",
        designTemplate: profile?.designTemplate || "blockpixel",
        customCursor: profile?.customCursor || "auto",
        gender: profile?.gender || "",
        // New fields
        contactEmail: user.profile?.contactEmail || "",
        phone: user.profile?.phone || "",
        location: user.profile?.location || "",
        website: user.profile?.website || "",
        birthDate: user.profile?.birthDate || "",
        languages: profile?.languages ? JSON.parse(profile.languages as string) : [],
        education: profile?.education ? JSON.parse(profile.education as string) : [],
        workHistory: profile?.workHistory ? JSON.parse(profile.workHistory as string) : [],
        widgetOrder: profile?.widgetOrder ? JSON.parse(profile.widgetOrder as string) : [],
    };
}

export async function createKnowledgeBlock(data: z.infer<typeof knowledgeBlockSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = knowledgeBlockSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    try {
        const limits = await getUserLimitsInternal(session.user.id);

        const currentCount = await prisma.knowledgeBlock.count({
            where: { userId: session.user.id }
        });

        if (!isWithinLimit(currentCount, limits.knowledge)) {
            return {
                success: false,
                error: `Your current plan is limited to ${limits.knowledge} knowledge blocks. Please upgrade to add more.`
            };
        }

        const encryptedContent = encrypt(parsed.data.content);

        await prisma.knowledgeBlock.create({
            data: {
                userId: session.user.id,
                title: parsed.data.title,
                content: encryptedContent,
                category: parsed.data.category || null,
                priority: parsed.data.priority,
                isActive: parsed.data.isActive,
                blockType: parsed.data.blockType || "text",
                metadata: parsed.data.metadata || null,
            },
        });

        revalidatePath("/dashboard/knowledge");
        return { success: true };
    } catch (error) {
        console.error("Knowledge block creation error:", error);
        return { success: false, error: "Failed to create knowledge block" };
    }
}

export async function updateKnowledgeBlock(id: string, data: z.infer<typeof knowledgeBlockSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const parsed = knowledgeBlockSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    try {
        const existing = await prisma.knowledgeBlock.findFirst({
            where: { id, userId: session.user.id },
        });

        if (!existing) {
            return { success: false, error: "Knowledge block not found" };
        }

        const encryptedContent = encrypt(parsed.data.content);

        await prisma.knowledgeBlock.update({
            where: { id },
            data: {
                title: parsed.data.title,
                content: encryptedContent,
                category: parsed.data.category || null,
                priority: parsed.data.priority,
                isActive: parsed.data.isActive,
                metadata: parsed.data.metadata || null,
            },
        });

        revalidatePath("/dashboard/knowledge");
        return { success: true };
    } catch (error) {
        console.error("Knowledge block update error:", error);
        return { success: false, error: "Failed to update knowledge block" };
    }
}

export async function deleteKnowledgeBlock(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const existing = await prisma.knowledgeBlock.findFirst({
            where: { id, userId: session.user.id },
        });

        if (!existing) {
            return { success: false, error: "Knowledge block not found" };
        }

        await prisma.knowledgeBlock.delete({ where: { id } });

        revalidatePath("/dashboard/knowledge");
        return { success: true };
    } catch (error) {
        console.error("Knowledge block deletion error:", error);
        return { success: false, error: "Failed to delete knowledge block" };
    }
}

export async function getKnowledgeBlocks() {
    const session = await auth();
    if (!session?.user?.id) {
        return [];
    }

    const blocks = await prisma.knowledgeBlock.findMany({
        where: { userId: session.user.id },
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    return blocks.map((block: any) => ({
        ...block,
        content: decrypt(block.content),
    }));
}

/** Planın izin verdiği blok sayısı; sınırsızsa Infinity. */
export async function getKnowledgeLimit(): Promise<number> {
    const session = await auth();
    if (!session?.user?.id) return 0;
    const { knowledge } = await getUserLimitsInternal(session.user.id);
    return knowledge === -1 ? Infinity : knowledge;
}

// Batch create multiple knowledge blocks at once (for AI file analysis)
export async function createKnowledgeBlocksBatch(blocksData: Array<{
    title: string;
    content: string;
    category?: string;
    priority?: number;
}>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const limits = await getUserLimitsInternal(session.user.id);

        const currentCount = await prisma.knowledgeBlock.count({
            where: { userId: session.user.id }
        });

        const maxLimit = limits.knowledge === -1 ? 999999 : limits.knowledge;
        const availableSlots = maxLimit - currentCount;

        if (availableSlots <= 0) {
            return {
                success: false,
                error: `Limit reached. Please upgrade to add more knowledge blocks.`
            };
        }

        // Limit to available slots
        const blocksToCreate = cleanBlocks(blocksData, "General").slice(0, availableSlots);

        // Create blocks
        const createdBlocks = await prisma.knowledgeBlock.createMany({
            data: blocksToCreate.map(block => ({
                userId: session.user.id,
                title: block.title,
                content: encrypt(block.content),
                category: block.category,
                priority: block.priority,
                isActive: true,
                blockType: "text",
            })),
        });

        revalidatePath("/dashboard/knowledge");

        return {
            success: true,
            created: createdBlocks.count,
            skipped: blocksData.length - blocksToCreate.length,
        };
    } catch (error) {
        console.error("Batch knowledge block creation error:", error);
        return { success: false, error: "Failed to create knowledge blocks" };
    }
}

export async function updateWidgetSettings(settings: WidgetSettings) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // Merge with defaults to ensure all fields exist
        const mergedSettings: WidgetSettings = { ...defaultWidgetSettings, ...settings };

        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                widgetSettings: JSON.stringify(mergedSettings),
            },
            update: {
                widgetSettings: JSON.stringify(mergedSettings),
            },
        });

        revalidatePath("/dashboard");
        revalidatePath("/dashboard/profile");
        revalidatePath(`/${session.user.username}`);
        return { success: true, settings: mergedSettings };
    } catch (error) {
        console.error("Widget settings update error:", error);
    }
}

export async function updateWidgetOrder(order: string[]) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                widgetOrder: JSON.stringify(order),
            },
            update: {
                widgetOrder: JSON.stringify(order),
            },
        });

        revalidatePath("/dashboard", "layout");
        revalidatePath("/dashboard/profile");
        revalidatePath(`/${session.user.username}`);
        return { success: true };
    } catch (error) {
        console.error("Widget order update error:", error);
        return { success: false, error: "Failed to update widget order" };
    }
}

export async function updateProducts(products: z.infer<typeof productsSchema>) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id },
            select: { id: true }
        });

        if (!profile) {
            return { success: false, error: "Profile not found" };
        }

        // Simple sync strategy: delete all and re-create
        // (For production, a diffing strategy might be better, but this is simpler for now)
        await prisma.$transaction([
            prisma.product.deleteMany({
                where: { profileId: profile.id }
            }),
            prisma.product.createMany({
                data: products.map((p, index) => ({
                    profileId: profile.id,
                    name: p.name,
                    description: p.description || null,
                    price: p.price,
                    currency: p.currency || "USD",
                    buyUrl: p.buyUrl,
                    imageUrl: p.imageUrl || null,
                    isActive: p.isActive ?? true,
                    order: p.order ?? index,
                }))
            })
        ]);

        revalidatePath("/dashboard");
        revalidatePath(`/${session.user.username}`);
        return { success: true };
    } catch (error) {
        console.error("Products update error:", error);
        return { success: false, error: "Failed to update products" };
    }
}


