"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";

// ============== Categories ==============

export async function getDocCategories() {
    const categories = await prisma.docCategory.findMany({
        orderBy: { order: "asc" },
        include: {
            articles: {
                where: { isPublished: true },
                orderBy: { order: "asc" },
                select: { id: true, title: true, slug: true }
            }
        }
    });
    return categories;
}

export async function getAllDocCategories() {
    const categories = await prisma.docCategory.findMany({
        orderBy: { order: "asc" },
        include: {
            articles: {
                orderBy: { order: "asc" },
                select: { id: true, title: true, slug: true, isPublished: true }
            },
            _count: { select: { articles: true } }
        }
    });
    return categories;
}

export async function createDocCategory(data: {
    name: string;
    slug: string;
    icon?: string;
}) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const category = await prisma.docCategory.create({
        data: {
            name: data.name,
            slug: data.slug,
            icon: data.icon
        }
    });

    revalidatePath("/docs");
    revalidatePath("/admin/docs");
    return category;
}

export async function updateDocCategory(id: string, data: {
    name?: string;
    slug?: string;
    icon?: string;
    order?: number;
}) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const category = await prisma.docCategory.update({
        where: { id },
        data
    });

    revalidatePath("/docs");
    revalidatePath("/admin/docs");
    return category;
}

export async function deleteDocCategory(id: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    await prisma.docCategory.delete({ where: { id } });
    revalidatePath("/docs");
    revalidatePath("/admin/docs");
}

// ============== Articles ==============

export async function getDocArticle(slug: string) {
    const article = await prisma.docArticle.findUnique({
        where: { slug },
        include: {
            category: {
                select: { id: true, name: true, slug: true }
            }
        }
    });
    return article;
}

export async function getDocArticleById(id: string) {
    const article = await prisma.docArticle.findUnique({
        where: { id },
        include: {
            category: {
                select: { id: true, name: true, slug: true }
            }
        }
    });
    return article;
}

export async function createDocArticle(data: {
    categoryId: string;
    title: string;
    slug: string;
    content: string;
    isPublished?: boolean;
}) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const article = await prisma.docArticle.create({
        data: {
            categoryId: data.categoryId,
            title: data.title,
            slug: data.slug,
            content: data.content,
            isPublished: data.isPublished ?? false
        }
    });

    revalidatePath("/docs");
    revalidatePath("/admin/docs");
    return article;
}

export async function updateDocArticle(id: string, data: {
    categoryId?: string;
    title?: string;
    slug?: string;
    content?: string;
    order?: number;
    isPublished?: boolean;
}) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const article = await prisma.docArticle.update({
        where: { id },
        data
    });

    revalidatePath("/docs");
    revalidatePath("/admin/docs");
    return article;
}

export async function deleteDocArticle(id: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    await prisma.docArticle.delete({ where: { id } });
    revalidatePath("/docs");
    revalidatePath("/admin/docs");
}

