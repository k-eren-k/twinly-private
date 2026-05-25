import { FeaturesClientPage } from "./FeaturesClient";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/features", {
        title: "Features - Twinly",
        description: "Discover the powerful features of Twinly.",
    });
}

export default function FeaturesPage() {
    return <FeaturesClientPage />;
}
