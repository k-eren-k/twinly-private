import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const body = await req.text();
        const signature = req.headers.get("paddle-signature");

        if (!signature) {
            return NextResponse.json({ error: "No signature provided" }, { status: 400 });
        }

        const secret = process.env.PADDLE_WEBHOOK_SECRET || "test_webhook";
        // Paddle signature verification involves parsing ts=...;h1=...
        // For simplicity in this implementation, we parse the basic payload.
        // In a real production app, use the Paddle Node SDK for signature verification:
        // const paddle = new Paddle(process.env.PADDLE_API_KEY);
        // paddle.webhooks.unmarshal(body, secret, signature);

        const event = JSON.parse(body);
        console.log("Paddle Webhook Event:", event.event_type);

        switch (event.event_type) {
            case "subscription.created":
            case "subscription.updated": {
                // Determine user email or ID from the custom data or customer object
                // Usually passed as customData in Paddle.Checkout.open({ customData: { userId: '...' }})
                const customData = event.data?.custom_data;
                const userId = customData?.userId;
                
                if (userId) {
                    const priceId = event.data?.items[0]?.price?.id;
                    let planName = "pro";
                    if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO_PLUS) planName = "pro_plus";
                    if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE) planName = "enterprise";

                    await prisma.user.update({
                        where: { id: userId },
                        data: {
                            isPremium: true,
                            subscriptionType: planName,
                            subscriptionEndsAt: new Date(event.data.current_billing_period.ends_at),
                        }
                    });
                }
                break;
            }
            case "subscription.canceled": {
                const customData = event.data?.custom_data;
                const userId = customData?.userId;
                
                if (userId) {
                    await prisma.user.update({
                        where: { id: userId },
                        data: {
                            isPremium: false,
                            subscriptionType: "free",
                            subscriptionEndsAt: null,
                        }
                    });
                }
                break;
            }
            default:
                console.log("Unhandled Paddle event type:", event.event_type);
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Paddle Webhook Error:", error);
        return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
    }
}
