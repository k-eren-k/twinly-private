"use server";

import { prisma as db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "./admin-auth";

export async function getBlogPosts() {
    try {
        const posts = await db.blogPost.findMany({
            orderBy: { createdAt: "desc" },
        });
        return { success: true, data: posts };
    } catch (error) {
        console.error("Failed to fetch blog posts:", error);
        return { success: false, error: "Failed to fetch blog posts" };
    }
}

export async function getPublishedBlogPosts() {
    try {
        const posts = await db.blogPost.findMany({
            where: { published: true },
            orderBy: { createdAt: "desc" },
        });
        return { success: true, data: posts };
    } catch (error) {
        console.error("Failed to fetch published blog posts:", error);
        return { success: false, error: "Failed to fetch published blog posts" };
    }
}

export async function getBlogPost(slug: string) {
    try {
        const post = await db.blogPost.findUnique({
            where: { slug },
        });
        return { success: true, data: post };
    } catch (error) {
        console.error("Failed to fetch blog post:", error);
        return { success: false, error: "Failed to fetch blog post" };
    }
}

export async function getBlogPostById(id: string) {
    try {
        const post = await db.blogPost.findUnique({
            where: { id },
        });
        return { success: true, data: post };
    } catch (error) {
        console.error("Failed to fetch blog post:", error);
        return { success: false, error: "Failed to fetch blog post" };
    }
}

export async function createBlogPost(data: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    author: string;
    readTime: string;
    coverImage?: string;
    featured?: boolean;
    published?: boolean;
}) {
    if (!(await checkAdminAuth())) return { success: false, error: "Unauthorized" };
    try {
        const post = await db.blogPost.create({
            data: {
                ...data,
            },
        });
        revalidatePath("/blog");
        revalidatePath("/admin/blog");
        return { success: true, data: post };
    } catch (error) {
        console.error("Failed to create blog post:", error);
        return { success: false, error: "Failed to create blog post" };
    }
}

export async function updateBlogPost(
    id: string,
    data: {
        title?: string;
        slug?: string;
        excerpt?: string;
        content?: string;
        category?: string;
        author?: string;
        readTime?: string;
        coverImage?: string;
        featured?: boolean;
        published?: boolean;
    }
) {
    if (!(await checkAdminAuth())) return { success: false, error: "Unauthorized" };
    try {
        const post = await db.blogPost.update({
            where: { id },
            data,
        });
        revalidatePath("/blog");
        revalidatePath("/admin/blog");
        return { success: true, data: post };
    } catch (error) {
        console.error("Failed to update blog post:", error);
        return { success: false, error: "Failed to update blog post" };
    }
}

export async function deleteBlogPost(id: string) {
    if (!(await checkAdminAuth())) return { success: false, error: "Unauthorized" };
    try {
        await db.blogPost.delete({
            where: { id },
        });
        revalidatePath("/blog");
        revalidatePath("/admin/blog");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete blog post:", error);
        return { success: false, error: "Failed to delete blog post" };
    }
}

