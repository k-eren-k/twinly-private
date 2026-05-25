import { notFound } from "next/navigation";
import { getDocCategories, getDocArticle } from "@/app/actions/docs";
import { DocPageClient } from "./DocPageClient";
import { LanguageProvider } from "@/components/LanguageProvider";

// --- TYPES ---
interface PageProps {
    params: Promise<{ slug: string[] }>;
}

// --- SERVER COMPONENT ---
export default async function DocArticlePage({ params }: PageProps) {
    const { slug } = await params;
    const articleSlug = slug.join("/");

    // Parallel data fetching
    const [article, categories] = await Promise.all([
        getDocArticle(articleSlug),
        getDocCategories()
    ]);

    if (!article || !article.isPublished) {
        notFound();
    }

    // Determine Prev/Next Links
    const allArticles = categories.flatMap((cat: any) => cat.articles);
    const currentIndex = allArticles.findIndex((a: any) => a.slug === articleSlug);
    const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
    const nextArticle = currentIndex < allArticles.length - 1 ? allArticles[currentIndex + 1] : null;

    return (
        <LanguageProvider>
            <DocPageClient
                article={article}
                categories={categories}
                prevArticle={prevArticle}
                nextArticle={nextArticle}
                articleSlug={articleSlug}
            />
        </LanguageProvider>
    );
}