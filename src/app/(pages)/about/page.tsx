import { AboutClientPage } from "./AboutClient";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/about", {
        title: "About - Twinly",
        description: "Learn more about Twinly and our mission.",
    });
}

export default function AboutPage() {
    return <AboutClientPage />;
}
