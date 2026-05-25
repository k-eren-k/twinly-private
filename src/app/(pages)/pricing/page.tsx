import { PricingClientPage } from "./PricingClient";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/pricing", {
        title: "Pricing - Twinly",
        description: "Choose the perfect plan for your digital twin.",
    });
}

export default async function PricingPage() {
    const session = await auth();
    let currentPlan = "free";

    if (session?.user?.email) {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { subscriptionType: true }
        });
        if (user?.subscriptionType) {
            currentPlan = user.subscriptionType;
        }
    }

    return <PricingClientPage currentPlan={currentPlan} />;
}
