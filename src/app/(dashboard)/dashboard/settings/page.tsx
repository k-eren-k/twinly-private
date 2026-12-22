import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { SettingsClient } from "@/components/dashboard/settings/SettingsClient";

export const metadata: Metadata = {
    title: "Settings | Zenith",
    description: "Manage your account settings, profile, and billing.",
};

export default async function SettingsPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            email: true,
            name: true,
            username: true,
            isPremium: true,
            subscriptionType: true,
            subscriptionEndsAt: true,
            twoFactorEnabled: true,
            profile: true,
        },
    });

    if (!user) {
        redirect("/login");
    }

    const userProp = {
        ...session.user,
        name: user.name,
        email: user.email,
        username: user.username,
        id: user.id,
        isPremium: user.isPremium,
        tier: user.subscriptionType || "free",
        subscriptionEndsAt: user.subscriptionEndsAt,
        twoFactorEnabled: user.twoFactorEnabled,
        profile: user.profile,
    };

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-24 text-zinc-900 dark:bg-background dark:text-zinc-100">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[-10%] right-[-20%] z-0 h-[600px] w-[600px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
            <div className="fixed bottom-[10%] left-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">


                <SettingsClient user={userProp} />
            </div>
        </div>
    );
}

