"use server";

import { requireAdmin } from "@/lib/admin-guard";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type Career = {
    id: string;
    title: string;
    department: string;
    location: string;
    type: string;
    description: string;
    requirements: string | null;
    isOpen: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export async function getCareers() {
    await requireAdmin();
    try {
        const careers = await prisma.career.findMany({
            orderBy: { createdAt: "desc" },
        });
        return { success: true, data: careers };
    } catch (error) {
        console.error("Error fetching careers:", error);
        return { success: false, error: "Failed to fetch careers" };
    }
}

export async function getPublicCareers() {
    try {
        const careers = await prisma.career.findMany({
            where: { isOpen: true },
            orderBy: { createdAt: "desc" },
        });
        return { success: true, data: careers };
    } catch (error) {
        console.error("Error fetching public careers:", error);
        return { success: false, error: "Failed to fetch careers" };
    }
}

export async function getCareerById(id: string) {
    try {
        const career = await prisma.career.findUnique({
            where: { id },
        });
        if (!career) return { success: false, error: "Career not found" };
        return { success: true, data: career };
    } catch (error) {
        console.error("Error fetching career:", error);
        return { success: false, error: "Failed to fetch career" };
    }
}

export async function createCareer(data: Omit<Career, "id" | "createdAt" | "updatedAt">) {
    await requireAdmin();
    try {
        const career = await prisma.career.create({
            data,
        });
        revalidatePath("/careers");
        revalidatePath("/admin/careers");
        return { success: true, data: career };
    } catch (error) {
        console.error("Error creating career:", error);
        return { success: false, error: "Failed to create career" };
    }
}

export async function updateCareer(id: string, data: Partial<Omit<Career, "id" | "createdAt" | "updatedAt">>) {
    await requireAdmin();
    try {
        const career = await prisma.career.update({
            where: { id },
            data,
        });
        revalidatePath("/careers");
        revalidatePath(`/careers/${id}`);
        revalidatePath("/admin/careers");
        return { success: true, data: career };
    } catch (error) {
        console.error("Error updating career:", error);
        return { success: false, error: "Failed to update career" };
    }
}

export async function deleteCareer(id: string) {
    await requireAdmin();
    try {
        await prisma.career.delete({
            where: { id },
        });
        revalidatePath("/careers");
        revalidatePath("/admin/careers");
        return { success: true };
    } catch (error) {
        console.error("Error deleting career:", error);
        return { success: false, error: "Failed to delete career" };
    }
}

