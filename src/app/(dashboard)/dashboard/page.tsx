import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { DashboardClient } from "./_components/DashboardClient";
export const maxDuration = 60; // Allow AI Chat Server Action up to 60s
export const metadata: Metadata = {
    title: "Dashboard | Zenith",
    description: "Manage your digital identity, links, and knowledge base.",
};

async function getDashboardStats(userId: string) {
    const [knowledgeCount, appointmentCount, linksCount] = await Promise.all([
        prisma.knowledgeBlock.count({ where: { userId, isActive: true } }),
        prisma.appointment.count({ where: { hostId: userId, status: "pending" } }),
        prisma.profile.findUnique({ where: { userId }, select: { links: true } }).then((p: any) => {
            if (!p?.links) return 0;
            try { return JSON.parse(p.links as string).length; } catch { return 0; }
        }),
    ]);
    return { knowledgeCount, appointmentCount, linksCount };
}

export default async function DashboardPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const stats = await getDashboardStats(session.user.id);
    const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });

    return (
        <DashboardClient
            stats={stats}
            session={session}
            profile={profile}
        />
    );
}
