import { NextResponse } from "next/server";
import { paddle } from "@/lib/paddle";
import prisma from "@/lib/db";
import { planFromPriceId } from "@/lib/paddle-plan";
import { EventName } from "@paddle/paddle-node-sdk";

export async function POST(req: Request) {
    const signature = req.headers.get("paddle-signature") || "";
    const body = await req.text();

    try {
        const secretKey = process.env.PADDLE_WEBHOOK_SECRET || "";
        
        if (signature && secretKey) {
            const eventData = await paddle.webhooks.unmarshal(body, secretKey, signature);

            if (eventData) {
                switch (eventData.eventType) {
                    case EventName.SubscriptionCreated:
                    case EventName.SubscriptionUpdated:
                    case EventName.SubscriptionActivated:
                        {
                            const subscription = eventData.data;
                            const customData = subscription.customData as { userId?: string } | undefined;
                            
                            const period = subscription.currentBillingPeriod;
                            const plan = planFromPriceId(subscription.items[0]?.price?.id);
                            if (customData?.userId && period && plan) {
                                // Müşteri bilgisini kaydet veya güncelle
                                await prisma.user.update({
                                    where: { id: customData.userId },
                                    data: {
                                        isPremium: true,
                                        subscriptionType: plan,
                                        // Bir sonraki fatura tarihi veya bitiş
                                        subscriptionEndsAt: new Date(period.endsAt)
                                    }
                                });

                                // Aboneliği kaydet
                                await prisma.subscription.upsert({
                                    where: { userId: customData.userId },
                                    create: {
                                        userId: customData.userId,
                                        status: subscription.status,
                                        plan: plan,
                                        currentPeriodStart: new Date(period.startsAt),
                                        currentPeriodEnd: new Date(period.endsAt),
                                        amount: parseInt(subscription.items[0]?.price?.unitPrice?.amount || "0"),
                                        currency: subscription.items[0]?.price?.unitPrice?.currencyCode || "USD",
                                        interval: "monthly"
                                    },
                                    update: {
                                        status: subscription.status,
                                        plan: plan,
                                        currentPeriodStart: new Date(period.startsAt),
                                        currentPeriodEnd: new Date(period.endsAt),
                                    }
                                });
                            }
                            break;
                        }
                    case EventName.SubscriptionCanceled:
                        {
                            const subscription = eventData.data;
                            const customData = subscription.customData as { userId?: string } | undefined;
                            
                            if (customData?.userId) {
                                await prisma.user.update({
                                    where: { id: customData.userId },
                                    data: {
                                        isPremium: false,
                                        subscriptionType: "free",
                                        // İsterseniz abonelik sonuna kadar premium kalmasını sağlayabilirsiniz
                                        // Burada anında düşürüyoruz.
                                    }
                                });
                                await prisma.subscription.update({
                                    where: { userId: customData.userId },
                                    data: {
                                        status: "canceled",
                                        canceledAt: new Date(),
                                    }
                                });
                            }
                            break;
                        }
                    // Diğer olayları dinleyebilirsiniz (örn: ödeme hataları)
                    default:
                        console.log("Unhandled event:", eventData.eventType);
                }
            }
        } else {
            console.warn("Signature or secret missing");
            return NextResponse.json({ error: "Missing signature or secret" }, { status: 401 });
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Webhook processing error:", err);
        return NextResponse.json({ error: "Webhook Error" }, { status: 400 });
    }
}
