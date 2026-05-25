"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";

export async function getChangelogs(publishedOnly = true) {
    const changelogs = await prisma.changelogEntry.findMany({
        where: publishedOnly ? { isPublished: true } : undefined,
        orderBy: { publishedAt: "desc" }
    });
    return changelogs;
}

export async function getChangelog(id: string) {
    const changelog = await prisma.changelogEntry.findUnique({
        where: { id }
    });
    return changelog;
}

export async function createChangelog(data: {
    version: string;
    title: string;
    content: string;
    type: string;
    isPublished?: boolean;
}) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const changelog = await prisma.changelogEntry.create({
        data: {
            version: data.version,
            title: data.title,
            content: data.content,
            type: data.type,
            isPublished: data.isPublished ?? false,
            publishedAt: data.isPublished ? new Date() : null
        }
    });

    revalidatePath("/changelog");
    revalidatePath("/admin/changelog");
    return changelog;
}

export async function updateChangelog(id: string, data: {
    version?: string;
    title?: string;
    content?: string;
    type?: string;
    isPublished?: boolean;
}) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const existing = await prisma.changelogEntry.findUnique({ where: { id } });
    if (!existing) throw new Error("Changelog entry not found");

    // Set publishedAt when publishing for the first time
    let publishedAt = existing.publishedAt;
    if (data.isPublished && !existing.isPublished) {
        publishedAt = new Date();
    }

    const changelog = await prisma.changelogEntry.update({
        where: { id },
        data: {
            ...data,
            publishedAt
        }
    });

    revalidatePath("/changelog");
    revalidatePath("/admin/changelog");
    return changelog;
}

export async function deleteChangelog(id: string) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    await prisma.changelogEntry.delete({ where: { id } });
    revalidatePath("/changelog");
    revalidatePath("/admin/changelog");
}

