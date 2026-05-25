"use server";

import { auth } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";

export async function uploadAvatar(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    const file = formData.get("file") as File;
    if (!file) {
        return { success: false, error: "No file uploaded" };
    }

    // Security check: only allow webp for this specific optimized flow
    if (file.type !== "image/webp") {
        return { success: false, error: "Only WebP images are allowed" };
    }

    // Size check: enforce compression (max 10KB for avatars)
    if (file.size > 10 * 1024) {
        return { success: false, error: "Image too large. Maximum 10KB allowed. Please use the quality slider to compress." };
    }

    try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Path to save: public/cdn/users/[userId].webp
        const uploadDir = join(process.cwd(), "public", "cdn", "users");

        // Ensure directory exists
        await mkdir(uploadDir, { recursive: true });

        const fileName = `${session.user.id}.webp`;
        const filePath = join(uploadDir, fileName);

        await writeFile(filePath, buffer);

        // Return .png for a more traditional look, Next.js rewrite will handle it
        // Add timestamp to bypass cache
        const publicPath = `/cdn/users/${session.user.id}.png?v=${Date.now()}`;

        // INSTANT DB UPDATE: Update the profile immediately
        await prisma.profile.upsert({
            where: { userId: session.user.id },
            update: { avatarUrl: publicPath },
            create: {
                userId: session.user.id,
                avatarUrl: publicPath
            },
        });

        revalidatePath("/", "layout");
        revalidatePath("/dashboard/profile");

        return { success: true, url: publicPath };
    } catch (error) {
        console.error("Avatar upload error:", error);
        return { success: false, error: "Failed to save avatar locally" };
    }
}

