import { CommunityClientPage } from "./CommunityClient";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/community", {
        title: "Community - Twinly",
        description: "Join the Twinly community.",
    });
}

export default function CommunityPage() {
    return <CommunityClientPage />;
}
