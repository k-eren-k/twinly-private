import prisma from "@/lib/db";
import { LanguageProvider } from "@/components/LanguageProvider";
import ShowcaseClient from "@/components/ShowcaseClient"; // Yukarıda oluşturduğumuz dosyayı import ediyoruz

// --- SERVER-SIDE DATA FETCHING ---
async function getShowcaseData() {
    const profiles = await prisma.profile.findMany({
        where: {
            isPublic: true,
            user: {
                username: { not: "" }
            }
        },
        include: {
            user: {
                select: {
                    username: true,
                    name: true,
                }
            }
        },
        take: 20,
        orderBy: { updatedAt: "desc" }
    });

    const themeStats = await prisma.profile.groupBy({
        by: ["designTemplate"],
        _count: { designTemplate: true },
        where: { isPublic: true }
    });

    const templates = [
        { id: "blockpixel", name: "BlockPixel", description: "Modern block-based layout", color: "from-violet-500 to-purple-600" },
        { id: "minimal", name: "Minimal", description: "Clean and simple design", color: "from-zinc-400 to-zinc-600" },
        { id: "developer", name: "Developer", description: "Code-focused portfolio", color: "from-emerald-500 to-teal-500" },
        { id: "creative", name: "Creative", description: "Bold and artistic style", color: "from-pink-500 to-rose-500" },
        { id: "corporate", name: "Corporate", description: "Professional business look", color: "from-blue-600 to-indigo-700" },
    ];

    return {
        profiles,
        templates: templates.map(t => ({
            ...t,
            userCount: themeStats.find((s: any) => s.designTemplate === t.id)?._count.designTemplate || 0
        }))
    };
}

export default async function ShowcasePage() {
    const { profiles, templates } = await getShowcaseData();

    return (
        <LanguageProvider>
            <ShowcaseClient profiles={profiles} templates={templates} />
        </LanguageProvider>
    );
}
