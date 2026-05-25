"use server";

import { checkAdminAuth } from "@/app/actions/admin-auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";

export async function uploadLogo(formData: FormData) {
    if (!(await checkAdminAuth())) {
        return { success: false, error: "Unauthorized" };
    }

    const file = formData.get("file") as File;
    const logoNum = formData.get("logoNum") as string; // "1", "2", or "3"

    if (!file || !logoNum) {
        return { success: false, error: "Invalid parameters" };
    }

    try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Path to save: public/cdn/logos/logoX_[timestamp].[ext]
        const uploadDir = join(process.cwd(), "public", "cdn", "logos");

        // Ensure directory exists
        await mkdir(uploadDir, { recursive: true });

        const extension = file.name.split('.').pop();
        const fileName = `logo${logoNum}_${Date.now()}.${extension}`;
        const filePath = join(uploadDir, fileName);

        await writeFile(filePath, buffer);

        const publicPath = `/cdn/logos/${fileName}`;

        // Update the Settings
        const updateData: any = {};
        updateData[`logo${logoNum}Url`] = publicPath;

        await prisma.settings.upsert({
            where: { id: "global" },
            update: updateData,
            create: {
                id: "global",
                ...updateData
            }
        });

        revalidatePath("/admin/control");
        revalidatePath("/", "layout");

        return { success: true, url: publicPath };
    } catch (error) {
        console.error("Logo upload error:", error);
        return { success: false, error: "Failed to upload logo" };
    }
}
