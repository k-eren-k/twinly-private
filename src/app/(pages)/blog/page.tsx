import { BlogContent } from "./BlogClient";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getMetadataForPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    return getMetadataForPath("/blog");
}

export default function BlogPage() {
    return (
        <LanguageProvider>
            <BlogContent />
        </LanguageProvider>
    );
}
