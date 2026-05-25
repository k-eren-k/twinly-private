"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const onboardingSchema = z.object({
    bio: z.string().min(10).max(2000),
    links: z.array(z.string().url().optional()).optional(),
});

type OnboardingInput = z.infer<typeof onboardingSchema>;

/**
 * Complete user onboarding and save profile data
 * Handles bio, links, and marks onboarding as complete
 */
export async function completeOnboarding(data: OnboardingInput) {
    try {
        const session = await auth();
        
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        // Validate input
        const validatedData = onboardingSchema.parse(data);

        // Update user profile
        const profile = await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                bio: validatedData.bio,
                links: validatedData.links?.length 
                    ? JSON.stringify(
                        validatedData.links
                            .filter((link): link is string => !!link)
                            .map((url, idx) => ({
                                title: `Link ${idx + 1}`,
                                url,
                                icon: "link"
                            }))
                    )
                    : undefined,
                onboardingCompleted: true,
                onboardingCompletedAt: new Date(),
            },
            update: {
                bio: validatedData.bio,
                links: validatedData.links?.length 
                    ? JSON.stringify(
                        validatedData.links
                            .filter((link): link is string => !!link)
                            .map((url, idx) => ({
                                title: `Link ${idx + 1}`,
                                url,
                                icon: "link"
                            }))
                    )
                    : undefined,
                onboardingCompleted: true,
                onboardingCompletedAt: new Date(),
            },
        });

        // Revalidate dashboard
        revalidatePath("/dashboard");

        return {
            success: true,
            data: profile,
        };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                error: error.issues[0]?.message || "Validation error",
            };
        }

        console.error("[ONBOARDING]", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to complete onboarding",
        };
    }
}

/**
 * Upload profile avatar file
 */
export async function uploadProfileAvatar(file: File) {
    try {
        const session = await auth();
        
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        // Validate file type and size
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!allowedTypes.includes(file.type)) {
            return { success: false, error: "Invalid image format" };
        }

        if (file.size > maxSize) {
            return { success: false, error: "File too large (max 5MB)" };
        }

        // In a real app, you'd upload to a cloud service (S3, Cloudinary, etc.)
        // For now, we'll just store the filename and you can implement actual upload
        const filename = `avatar_${session.user.id}_${Date.now()}_${file.name}`;

        // Update profile with avatar URL
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                avatarUrl: `/uploads/avatars/${filename}`,
            },
            update: {
                avatarUrl: `/uploads/avatars/${filename}`,
            },
        });

        return {
            success: true,
            filename,
            url: `/uploads/avatars/${filename}`,
        };
    } catch (error) {
        console.error("[UPLOAD_AVATAR]", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to upload avatar",
        };
    }
}

/**
 * Upload CV file and trigger AI processing
 */
export async function uploadProfileCV(file: File) {
    try {
        const session = await auth();
        
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        // Validate file type and size
        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            return { success: false, error: "Invalid file format (PDF, DOC, DOCX only)" };
        }

        if (file.size > maxSize) {
            return { success: false, error: "File too large (max 10MB)" };
        }

        // In a real app, you'd upload to a cloud service
        const filename = `cv_${session.user.id}_${Date.now()}_${file.name}`;

        // Store the file path in DB
        const cvUrl = `/uploads/cvs/${filename}`;
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            create: { userId: session.user.id, cvUrl },
            update: { cvUrl },
        });

        // --- NEW: Trigger AI Analysis (only for PDF for now) ---
        if (file.type === "application/pdf") {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const { processCV } = await import("./cv-intelligence"); 
                // We use dynamic import or just import at top. Let's import at top if possible.
                await processCV(buffer);
            } catch (aiError) {
                console.warn("[CV_AI_PROCESS_FAILED]", aiError);
                // We don't fail the whole upload if AI fails
            }
        }

        return {
            success: true,
            filename,
            url: cvUrl,
        };
    } catch (error) {
        console.error("[UPLOAD_CV]", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to upload CV",
        };
    }
}
