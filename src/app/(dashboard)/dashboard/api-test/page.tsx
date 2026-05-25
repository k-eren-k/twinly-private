import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { ApiTestClient } from "./_components/ApiTestClient";

export default async function ApiTestPage() {
    const session = await auth();
    if (!session?.user?.email) redirect("/login");

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: {
            isPremium: true,
            apiKey: true,
        },
    });

    if (!user) redirect("/login");
    if (!user.isPremium) redirect("/dashboard/api-keys");

    return (
        <ApiTestClient
            initialKey={user.apiKey}
        />
    );
}

