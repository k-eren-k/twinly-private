import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { ApiKeyClient } from "./_components/ApiKeyClient";

export default async function ApiKeysPage() {
    const session = await auth();
    if (!session?.user?.email) redirect("/login");

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: {
            isPremium: true,
            apiKey: true,
            apiMinuteLimit: true,
            apiDailyLimit: true,
            apiUsageCount: true,
        },
    });

    if (!user) redirect("/login");

    return (
        <ApiKeyClient
            initialData={{
                hasKey: !!user.apiKey,
                isPremium: user.isPremium,
                limits: {
                    minute: user.apiMinuteLimit,
                    daily: user.apiDailyLimit,
                },
                usage: {
                    count: user.apiUsageCount,
                }
            }}
        />
    );
}

