import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/careers", {
        title: "Careers - Join Twinly",
        description: "Join the team building the future of digital identity and AI twins. Explore open roles at Twinly.",
    });
}

export default function CareersLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
