import { MetadataRoute } from 'next';
import prisma from "@/lib/db";
import { getCanonicalAppOrigin } from '@/lib/paddle-utils';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = getCanonicalAppOrigin();

    // 1. Static Routes
    const staticRoutes: MetadataRoute.Sitemap = [
        { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
        { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/forum`, lastModified: new Date(), changeFrequency: 'always', priority: 0.9 },
        { url: `${baseUrl}/pricing`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/docs`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/careers`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    ];

    try {
        if (!prisma) {
            console.warn("Prisma not initialized — skipping dynamic sitemap generation.");
            return staticRoutes;
        }
        // 2. Fetch Public Profiles
        const profiles = await prisma.profile.findMany({
            where: { isPublic: true },
            select: { 
                user: { select: { username: true } },
            },
            take: 10000 // Limit to avoid memory issues on huge sites
        });

        const profileRoutes: MetadataRoute.Sitemap = profiles
            .filter((p: any) => p.user?.username)
            .map((p: any) => ({
                url: `${baseUrl}/${p.user.username}`,
                lastModified: new Date(), // Ideally we'd use profile.updatedAt if available
                changeFrequency: 'daily',
                priority: 0.8,
            }));

        // 3. Fetch Blog Posts
        const blogPosts = await prisma.blogPost.findMany({
            where: { published: true },
            select: { slug: true, updatedAt: true },
            take: 5000
        });

        const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post: { slug: string; updatedAt: Date }) => ({
            url: `${baseUrl}/blog/${post.slug}`,
            lastModified: post.updatedAt,
            changeFrequency: 'weekly',
            priority: 0.7,
        }));

        // 4. Fetch Forum Topics
        const forumTopics = await prisma.forumTopic.findMany({
            select: { slug: true, updatedAt: true },
            take: 5000
        });

        const forumRoutes: MetadataRoute.Sitemap = forumTopics.map((topic: { slug: string; updatedAt: Date }) => ({
            url: `${baseUrl}/forum/t/${topic.slug}`, // Assumes forum URLs follow this pattern
            lastModified: topic.updatedAt,
            changeFrequency: 'daily',
            priority: 0.6,
        }));

        return [...staticRoutes, ...profileRoutes, ...blogRoutes, ...forumRoutes];
    } catch (error) {
        console.error("Error generating dynamic sitemap:", error);
        return staticRoutes; // Fallback to static routes if DB fails
    }
}
