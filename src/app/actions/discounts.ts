"use server";

import prisma from "@/lib/db";
import { checkAdminAuth } from "./admin-auth";
import { revalidatePath } from "next/cache";

export async function getDiscounts() {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) throw new Error("Unauthorized");

    return await prisma.discountCode.findMany({
        orderBy: { createdAt: "desc" },
    });
}

export async function createDiscount(data: {
    code: string;
    discountType: string;
    amount: number;
    maxUses: number | null;
    validFrom: string | null;
    validUntil: string | null;
    paddleDiscountId: string | null;
}) {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) throw new Error("Unauthorized");

    const existing = await prisma.discountCode.findUnique({
        where: { code: data.code.toUpperCase() }
    });

    if (existing) {
        return { success: false, error: "Discount code already exists" };
    }

    const discount = await prisma.discountCode.create({
        data: {
            code: data.code.toUpperCase(),
            discountType: data.discountType,
            amount: data.amount,
            maxUses: data.maxUses,
            validFrom: data.validFrom ? new Date(data.validFrom) : null,
            validUntil: data.validUntil ? new Date(data.validUntil) : null,
            paddleDiscountId: data.paddleDiscountId,
            isActive: true,
        }
    });


    revalidatePath("/admin/discounts");
    return { success: true, discount };
}

export async function updateDiscount(id: string, data: {
    isActive?: boolean;
    maxUses?: number | null;
    validUntil?: string | null;
}) {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) throw new Error("Unauthorized");

    const discount = await prisma.discountCode.update({
        where: { id },
        data: {
            isActive: data.isActive,
            maxUses: data.maxUses,
            validUntil: data.validUntil ? new Date(data.validUntil) : null,
        }
    });

    revalidatePath("/admin/discounts");
    return { success: true, discount };
}

export async function deleteDiscount(id: string) {
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) throw new Error("Unauthorized");

    await prisma.discountCode.delete({
        where: { id }
    });

    revalidatePath("/admin/discounts");
    return { success: true };
}

export async function validateDiscountCode(code: string) {
    // This is public, used during checkout
    const discount = await prisma.discountCode.findUnique({
        where: { code: code.toUpperCase() }
    });

    if (!discount) {
        return { success: false, error: "Invalid discount code" };
    }

    if (!discount.isActive) {
        return { success: false, error: "Discount code is no longer active" };
    }

    if (discount.maxUses !== null && discount.currentUses >= discount.maxUses) {
        return { success: false, error: "Discount code limit reached" };
    }

    const now = new Date();
    if (discount.validFrom && discount.validFrom > now) {
        return { success: false, error: "Discount code is not active yet" };
    }

    if (discount.validUntil && discount.validUntil < now) {
        return { success: false, error: "Discount code has expired" };
    }

    return { success: true, discount };
}
