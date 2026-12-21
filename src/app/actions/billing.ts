"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { logSecurityEvent } from "@/lib/security-logger";
import { nanoid } from "nanoid";
import { DEFAULT_PADDLE_CLIENT_TOKEN } from '@/lib/paddle-utils';

/**
 * Creates a dev purchase for testing purposes.
 * Updates user to premium and creates a fake invoice.
 */
export async function createDevPurchase(plan: "pro" | "pro_plus" | "enterprise") {
    // Ödemesiz satın alma yalnızca geliştirme ortamında.
    if (process.env.NODE_ENV === "production") {
        return { success: false, error: "Not available" };
    }
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return { success: false, error: "Not authenticated" };
        }

        const { headers } = await import("next/headers");
        const headersList = await headers();
        const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return { success: false, error: "User not found" };
        }

        // Determine plan details
        const planDetails = {
            pro: {
                price: 400, // cents
                name: "Pro Plan",
                limits: {
                    links: 50,
                    knowledge: 20,
                    aiChats: 1000 // Unlimited effectively
                }
            },
            pro_plus: {
                price: 800,
                name: "Pro Plus Plan",
                limits: {
                    links: -1,
                    knowledge: -1,
                    aiChats: -1
                }
            },
            enterprise: {
                price: 9900,
                name: "Enterprise Plan",
                limits: {
                    links: -1, // Unlimited
                    knowledge: -1,
                    aiChats: -1
                }
            }
        };

        const selectedPlan = planDetails[plan] || planDetails.pro;
        const now = new Date();
        const nextMonth = new Date(now);
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        // 1. Create/Update Subscription
        const subscription = await prisma.subscription.upsert({
            where: { userId: user.id },
            update: {
                plan: plan,
                status: "active",
                amount: selectedPlan.price,
                currentPeriodStart: now,
                currentPeriodEnd: nextMonth,
                updatedAt: now,
            },
            create: {
                userId: user.id,
                plan: plan,
                status: "active",
                amount: selectedPlan.price,
                currency: "USD",
                interval: "monthly",
                currentPeriodStart: now,
                currentPeriodEnd: nextMonth,
            },
        });

        // 2. Create Invoice
        const invoiceNumber = `INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        await prisma.invoice.create({
            data: {
                subscriptionId: subscription.id,
                invoiceNumber,
                status: "paid",
                subtotal: selectedPlan.price,
                total: selectedPlan.price,
                amountPaid: selectedPlan.price,
                currency: "USD",
                periodStart: now,
                periodEnd: nextMonth,
                paidAt: now,
                paymentMethod: "dev_mode_bypass",
                lineItems: JSON.stringify([
                    {
                        description: `${selectedPlan.name} (Dev Purchase)`,
                        quantity: 1,
                        unitAmount: selectedPlan.price,
                        amount: selectedPlan.price
                    }
                ]),
            },
        });

        // 3. Update User Premium Status & Limits
        // Update global limits based on plan
        // NOTE: In a real app, limits might be dynamic from Settings table, 
        // but here we set common defaults for the user if schema supports override 
        // or rely on the isPremium flag + subscriptionType.

        await prisma.user.update({
            where: { id: user.id },
            data: {
                isPremium: true,
                subscriptionType: plan,
                subscriptionEndsAt: nextMonth,
                // Update API limits if needed
                apiDailyLimit: plan === "pro" ? 1000 : plan === "pro_plus" ? 5000 : 500,
                apiMinuteLimit: plan === "pro" ? 60 : plan === "pro_plus" ? 120 : 10,
            },
        });

        revalidatePath("/dashboard");
        revalidatePath("/admin/billing");

        await logSecurityEvent("SUBSCRIPTION_PURCHASED", ip, {
            userId: user.id,
            plan: plan,
            amount: selectedPlan.price
        });

        return { success: true };

    } catch (error) {
        console.error("Dev purchase error:", error);
        return { success: false, error: "Transaction failed" };
    }
}

/**
 * Validates and upgrades user plan
 * Note: Real checkout is now handled entirely on the client via Paddle.js
 * This function only remains for Dev Simulation purposes.
 */
export async function upgradePlan(planId: string) {
    if (!["pro", "pro_plus", "enterprise"].includes(planId)) {
        throw new Error("Invalid plan ID");
    }

    // USE THE HARDCODED LIVE CLIENT TOKEN DIRECTLY
    const paddleToken = DEFAULT_PADDLE_CLIENT_TOKEN;
    const useSimulation = false;

    if (useSimulation) {
        console.log("Using Dev Simulation for upgrade...");
        const result = (await createDevPurchase(planId as any)) as any;
        return { ...result, mode: 'simulation' };
    }

    return { success: false, error: "Real transactions are handled on the client." };
}

export async function getSubscription() {
    const session = await auth();
    if (!session?.user?.id) return null;

    const subscription = await prisma.subscription.findUnique({
        where: { userId: session.user.id },
    });
    return subscription;
}

export async function getInvoices() {
    const session = await auth();
    if (!session?.user?.id) return [];

    // Assuming invoices are accessed via subscription relation or directly via userId if that exists in schema
    // Let's try direct relation first if it exists, otherwise via subscription
    // But createDevPurchase links invoice to subscriptionId.

    // We need to find subscription first
    const subscription = await prisma.subscription.findUnique({
        where: { userId: session.user.id },
        include: { invoices: { orderBy: { createdAt: 'desc' } } }
    });

    return subscription?.invoices || [];
}

export async function cancelSubscription() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const subscription = await prisma.subscription.findUnique({
        where: { userId: session.user.id },
    });

    if (!subscription) throw new Error("No subscription found");

    await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
            status: "canceled",
            canceledAt: new Date(),
            cancelAtPeriodEnd: true
        }
    });

    revalidatePath("/dashboard/billing");
    return { success: true };
}

export async function getPaymentMethods() {
    const session = await auth();
    if (!session?.user?.id) return [];

    const methods = await prisma.paymentMethod.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
    });
    return methods;
}

export async function addPaymentMethod(data: {
    type: string;
    brand: string;
    last4: string;
    expiryMonth: number;
    expiryYear: number;
}) {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Not authenticated" };

    // Validate inputs
    if (!data.last4 || data.last4.length !== 4) {
        return { success: false, error: "Invalid card number" };
    }
    if (!data.expiryMonth || data.expiryMonth < 1 || data.expiryMonth > 12) {
        return { success: false, error: "Invalid expiry month" };
    }
    if (!data.expiryYear || data.expiryYear < new Date().getFullYear()) {
        return { success: false, error: "Card has expired" };
    }

    // Check if user already has payment methods
    const existingMethods = await prisma.paymentMethod.findMany({
        where: { userId: session.user.id },
    });

    const isFirstMethod = existingMethods.length === 0;

    const method = await prisma.paymentMethod.create({
        data: {
            userId: session.user.id,
            type: data.type || "card",
            brand: data.brand || "visa",
            last4: data.last4,
            expiryMonth: data.expiryMonth,
            expiryYear: data.expiryYear,
            isDefault: isFirstMethod, // First card is automatically default
        },
    });

    revalidatePath("/dashboard/billing");
    return { success: true, data: method };
}

export async function updatePaymentMethod(id: string, data: {
    brand?: string;
    last4?: string;
    expiryMonth?: number;
    expiryYear?: number;
}) {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Not authenticated" };

    // Verify ownership
    const method = await prisma.paymentMethod.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!method) {
        return { success: false, error: "Payment method not found" };
    }

    await prisma.paymentMethod.update({
        where: { id },
        data: {
            brand: data.brand ?? method.brand,
            last4: data.last4 ?? method.last4,
            expiryMonth: data.expiryMonth ?? method.expiryMonth,
            expiryYear: data.expiryYear ?? method.expiryYear,
        },
    });

    revalidatePath("/dashboard/billing");
    return { success: true };
}

export async function deletePaymentMethod(id: string) {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Not authenticated" };

    // Verify ownership
    const method = await prisma.paymentMethod.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!method) {
        return { success: false, error: "Payment method not found" };
    }

    await prisma.paymentMethod.delete({ where: { id } });

    // If this was the default, set another one as default
    if (method.isDefault) {
        const nextMethod = await prisma.paymentMethod.findFirst({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'desc' },
        });
        if (nextMethod) {
            await prisma.paymentMethod.update({
                where: { id: nextMethod.id },
                data: { isDefault: true },
            });
        }
    }

    revalidatePath("/dashboard/billing");
    return { success: true };
}

export async function setDefaultPaymentMethod(id: string) {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Not authenticated" };

    // Verify ownership
    const method = await prisma.paymentMethod.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!method) {
        return { success: false, error: "Payment method not found" };
    }

    // Unset all defaults
    await prisma.paymentMethod.updateMany({
        where: { userId: session.user.id },
        data: { isDefault: false },
    });

    // Set new default
    await prisma.paymentMethod.update({
        where: { id },
        data: { isDefault: true },
    });

    revalidatePath("/dashboard/billing");
    return { success: true };
}

/**
 * Grants 14 days of free premium to the currently logged in user.
 */
export async function claimFreeTrialGift(plan: "pro" | "pro_plus") {
    try {
        const session = await auth();
        if (!session?.user?.email) {
            return { success: false, error: "Not authenticated" };
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return { success: false, error: "User not found" };
        }

        // Deneme hediyesi hesap başına bir kez; mevcut aboneliğin üzerine yazılmaz.
        const existing = await prisma.subscription.findUnique({ where: { userId: user.id } });
        if (existing) {
            return { success: false, error: "Deneme üyeliği daha önce kullanılmış" };
        }

        const now = new Date();
        const fourteenDaysLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

        // 1. Create/Update Subscription
        const subscription = await prisma.subscription.upsert({
            where: { userId: user.id },
            update: {
                plan: plan,
                status: "active",
                amount: 0,
                currentPeriodStart: now,
                currentPeriodEnd: fourteenDaysLater,
                trialStart: now,
                trialEnd: fourteenDaysLater,
                updatedAt: now,
            },
            create: {
                userId: user.id,
                plan: plan,
                status: "active",
                amount: 0,
                currency: "USD",
                interval: "monthly",
                currentPeriodStart: now,
                currentPeriodEnd: fourteenDaysLater,
                trialStart: now,
                trialEnd: fourteenDaysLater,
            },
        });

        // 2. Create Invoice
        const invoiceNumber = `GFT-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await prisma.invoice.create({
            data: {
                subscriptionId: subscription.id,
                invoiceNumber,
                status: "paid",
                subtotal: 0,
                total: 0,
                amountPaid: 0,
                currency: "USD",
                periodStart: now,
                periodEnd: fourteenDaysLater,
                paidAt: now,
                paymentMethod: "gift_promotion_14d",
                lineItems: JSON.stringify([
                    {
                        description: `${plan === "pro" ? "Pro" : "Pro Plus"} Plan - 14 Gün Bedava Kampanyası`,
                        quantity: 1,
                        unitAmount: 0,
                        amount: 0
                    }
                ]),
            },
        });

        // 3. Update User Premium Status & Limits
        await prisma.user.update({
            where: { id: user.id },
            data: {
                isPremium: true,
                subscriptionType: plan,
                subscriptionEndsAt: fourteenDaysLater,
                apiDailyLimit: plan === "pro" ? 1000 : 5000,
                apiMinuteLimit: plan === "pro" ? 60 : 120,
            },
        });

        revalidatePath("/dashboard");
        revalidatePath("/admin/billing");
        revalidatePath("/dashboard/billing");

        return { success: true };
    } catch (error) {
        console.error("claimFreeTrialGift error:", error);
        return { success: false, error: "Hediye üyeliği alınamadı" };
    }
}


