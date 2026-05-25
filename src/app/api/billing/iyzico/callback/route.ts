import { NextResponse } from 'next/server';
import { iyzico } from '@/lib/iyzico';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const token = formData.get('token');

        if (!token) {
            return NextResponse.redirect(new URL('/dashboard/billing?error=missing_token', request.url));
        }

        // Verify payment with Iyzico
        const result: any = await new Promise((resolve) => {
            iyzico.checkoutForm.retrieve({
                locale: 'tr',
                token: token.toString()
            }, (err: any, result: any) => {
                if (err) resolve({ status: 'failure' });
                else resolve(result);
            });
        });

        if (result.status !== 'success' || result.paymentStatus !== 'SUCCESS') {
            console.error("Iyzico Payment Failed:", result.errorMessage);
            return NextResponse.redirect(new URL(`/dashboard/billing?error=payment_failed&msg=${encodeURIComponent(result.errorMessage || '')}`, request.url));
        }

        // Payment successful! Extract details
        const userId = result.basketId.startsWith('B-') ? result.buyer.externalId : null;
        // In our initiateIyzicoPayment, we set buyer.id to user.id
        const actualUserId = result.buyer.id;
        const planId = result.basketItems[0].id; // "pro", "pro_plus", etc.
        const amount = result.paidPrice;
        const currency = result.currency;

        // 1. Update User
        const now = new Date();
        const nextMonth = new Date(now);
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        await prisma.user.update({
            where: { id: actualUserId },
            data: {
                isPremium: true,
                subscriptionType: planId,
                subscriptionEndsAt: nextMonth,
                apiDailyLimit: planId === "pro" ? 1000 : planId === "pro_plus" ? 5000 : 500,
                apiMinuteLimit: planId === "pro" ? 60 : planId === "pro_plus" ? 120 : 10,
            }
        });

        // 2. Create/Update Subscription record
        const subscription = await prisma.subscription.upsert({
            where: { userId: actualUserId },
            update: {
                plan: planId,
                status: "active",
                amount: Math.round(parseFloat(amount) * 100),
                currentPeriodStart: now,
                currentPeriodEnd: nextMonth,
                updatedAt: now,
            },
            create: {
                userId: actualUserId,
                plan: planId,
                status: "active",
                amount: Math.round(parseFloat(amount) * 100),
                currency: currency,
                interval: "monthly",
                currentPeriodStart: now,
                currentPeriodEnd: nextMonth,
            }
        });

        // 3. Create Invoice
        await prisma.invoice.create({
            data: {
                subscriptionId: subscription.id,
                invoiceNumber: `INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
                status: "paid",
                subtotal: Math.round(parseFloat(amount) * 100),
                total: Math.round(parseFloat(amount) * 100),
                amountPaid: Math.round(parseFloat(amount) * 100),
                currency: currency,
                periodStart: now,
                periodEnd: nextMonth,
                paidAt: now,
                paymentMethod: `iyzico_${result.paymentId}`,
                lineItems: JSON.stringify([
                    {
                        description: `${planId.toUpperCase()} Plan Subscription`,
                        quantity: 1,
                        unitAmount: Math.round(parseFloat(amount) * 100),
                        amount: Math.round(parseFloat(amount) * 100)
                    }
                ]),
            }
        });

        revalidatePath('/dashboard');
        revalidatePath('/dashboard/billing');

        // Redirect to success page
        return NextResponse.redirect(new URL('/dashboard/billing?status=success', request.url));

    } catch (error) {
        console.error("Iyzico Callback Error:", error);
        return NextResponse.redirect(new URL('/dashboard/billing?error=system_error', request.url));
    }
}
