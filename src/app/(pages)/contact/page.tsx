import { ContactClientPage } from "./ContactClient";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/contact", {
        title: "Contact Us - Twinly",
        description: "Get in touch with the Twinly team.",
    });
}

export default function ContactPage() {
    return <ContactClientPage />;
}
