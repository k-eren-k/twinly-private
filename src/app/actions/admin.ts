"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { sendMarketingEmail } from "@/lib/mail";

export async function sendNewsletter(subject: string, content: string) {
    const session = await auth();
    if (!session?.user?.isAdmin) {
        return { error: "Unauthorized" };
    }

    try {
        // Find all users who opted into marketing emails
        const subscribedUsers = await prisma.user.findMany({
            where: {
                profile: {
                    marketingEmailsEnabled: true
                }
            },
            select: {
                email: true,
                name: true
            }
        });

        if (subscribedUsers.length === 0) {
            return { success: true, count: 0, message: "No subscribers found." };
        }

        // Send emails to all subscribers
        const results = await Promise.allSettled(
            subscribedUsers.map((user: { email: string; name: string | null }) => 
                sendMarketingEmail(user.email, user.name || "User", subject, content)
            )
        );

        const successCount = results.filter(r => r.status === "fulfilled").length;

        return { 
            success: true, 
            count: successCount, 
            message: `${successCount} emails sent successfully.` 
        };
    } catch (error) {
        console.error("Failed to send newsletter:", error);
        return { error: "Failed to send emails." };
    }
}
