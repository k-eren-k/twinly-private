"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";

// ============== Categories ==============

export async function getForumCategories() {
    const categories = await prisma.forumCategory.findMany({
        orderBy: { order: "asc" },
        include: {
            _count: {
                select: { topics: true }
            },
            topics: {
                take: 1,
                orderBy: { updatedAt: "desc" },
                include: {
                    author: {
                        select: { name: true, username: true }
                    },
                    _count: {
                        select: { replies: true }
                    }
                }
            }
        }
    });
    return categories;
}

export async function getForumCategory(slug: string) {
    const category = await prisma.forumCategory.findUnique({
        where: { slug },
        include: {
            topics: {
                orderBy: [
                    { isPinned: "desc" },
                    { updatedAt: "desc" }
                ],
                include: {
                    author: {
                        select: { id: true, name: true, username: true }
                    },
                    _count: {
                        select: { replies: true }
                    }
                }
            }
        }
    });
    return category;
}

export async function createForumCategory(data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    color?: string;
}) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const category = await prisma.forumCategory.create({
        data: {
            name: data.name,
            slug: data.slug,
            description: data.description,
            icon: data.icon,
            color: data.color,
        }
    });

    revalidatePath("/forum");
    revalidatePath("/admin/forum");
    return category;
}

export async function updateForumCategory(id: string, data: {
    name?: string;
    slug?: string;
    description?: string;
    icon?: string;
    color?: string;
    order?: number;
    isLocked?: boolean;
}) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const category = await prisma.forumCategory.update({
        where: { id },
        data
    });

    revalidatePath("/forum");
    revalidatePath("/admin/forum");
    return category;
}

export async function deleteForumCategory(id: string) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    await prisma.forumCategory.delete({ where: { id } });
    revalidatePath("/forum");
    revalidatePath("/admin/forum");
}

// ============== Topics ==============

export async function getForumTopic(slug: string) {
    const topic = await prisma.forumTopic.update({
        where: { slug },
        data: { viewCount: { increment: 1 } },
        include: {
            author: {
                select: { id: true, name: true, username: true }
            },
            category: {
                select: { id: true, name: true, slug: true }
            },
            replies: {
                orderBy: { createdAt: "asc" },
                include: {
                    author: {
                        select: { id: true, name: true, username: true }
                    }
                }
            }
        }
    });
    return topic;
}

export async function createForumTopic(data: {
    categoryId: string;
    title: string;
    content: string;
}) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("You must be logged in to create a topic");
    }

    // Generate slug from title
    const baseSlug = data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    // Add timestamp to ensure uniqueness
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const topic = await prisma.forumTopic.create({
        data: {
            categoryId: data.categoryId,
            authorId: session.user.id,
            title: data.title,
            slug,
            content: data.content,
        }
    });

    revalidatePath("/forum");
    return topic;
}

export async function updateForumTopic(id: string, data: {
    title?: string;
    content?: string;
    isPinned?: boolean;
    isLocked?: boolean;
    isSolved?: boolean;
}) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const topic = await prisma.forumTopic.findUnique({ where: { id } });
    if (!topic) throw new Error("Topic not found");

    // Only author or admin can edit
    const isAuthor = topic.authorId === session.user.id;

    if (!isAuthor) {
        throw new Error("Unauthorized");
    }

    const updated = await prisma.forumTopic.update({
        where: { id },
        data
    });

    revalidatePath("/forum");
    return updated;
}

export async function deleteForumTopic(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const topic = await prisma.forumTopic.findUnique({ where: { id } });
    if (!topic) throw new Error("Topic not found");

    const isAuthor = topic.authorId === session.user.id;

    if (!isAuthor) {
        throw new Error("Unauthorized");
    }

    await prisma.forumTopic.delete({ where: { id } });
    revalidatePath("/forum");
}

// ============== Replies ==============

export async function createForumReply(data: {
    topicId: string;
    content: string;
}) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("You must be logged in to reply");
    }

    const topic = await prisma.forumTopic.findUnique({ where: { id: data.topicId } });
    if (!topic) throw new Error("Topic not found");
    if (topic.isLocked) throw new Error("This topic is locked");

    const reply = await prisma.forumReply.create({
        data: {
            topicId: data.topicId,
            authorId: session.user.id,
            content: data.content,
        }
    });

    // Update topic's updatedAt
    await prisma.forumTopic.update({
        where: { id: data.topicId },
        data: { updatedAt: new Date() }
    });

    revalidatePath("/forum");
    return reply;
}

export async function updateForumReply(id: string, data: {
    content?: string;
    isAccepted?: boolean;
}) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const reply = await prisma.forumReply.findUnique({
        where: { id },
        include: { topic: true }
    });
    if (!reply) throw new Error("Reply not found");

    const isAuthor = reply.authorId === session.user.id;
    const isTopicAuthor = reply.topic.authorId === session.user.id;

    if (!isAuthor && !isTopicAuthor) {
        throw new Error("Unauthorized");
    }

    const updateData: { content?: string; isAccepted?: boolean } = {};

    if (data.content !== undefined && isAuthor) {
        updateData.content = data.content;
    }

    if (data.isAccepted !== undefined && isTopicAuthor) {
        updateData.isAccepted = data.isAccepted;

        // If accepting a reply, mark topic as solved
        if (data.isAccepted) {
            await prisma.forumTopic.update({
                where: { id: reply.topicId },
                data: { isSolved: true }
            });
        }
    }

    const updated = await prisma.forumReply.update({
        where: { id },
        data: updateData
    });

    revalidatePath("/forum");
    return updated;
}

export async function deleteForumReply(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const reply = await prisma.forumReply.findUnique({ where: { id } });
    if (!reply) throw new Error("Reply not found");

    const isAuthor = reply.authorId === session.user.id;

    if (!isAuthor) {
        throw new Error("Unauthorized");
    }

    await prisma.forumReply.delete({ where: { id } });
    revalidatePath("/forum");
}

export async function upvoteForumReply(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("You must be logged in to upvote");
    }

    const reply = await prisma.forumReply.update({
        where: { id },
        data: { upvotes: { increment: 1 } }
    });

    revalidatePath("/forum");
    return reply;
}

// ============== Admin Stats ==============

export async function getForumStats() {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const [categories, topics, replies] = await Promise.all([
        prisma.forumCategory.count(),
        prisma.forumTopic.count(),
        prisma.forumReply.count()
    ]);

    return { categories, topics, replies };
}

export async function getAdminForumTopics() {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    const topics = await prisma.forumTopic.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            author: { select: { id: true, name: true, username: true, email: true } },
            category: { select: { id: true, name: true } },
            _count: { select: { replies: true } }
        }
    });

    return topics;
}

export async function deleteAdminForumTopic(id: string) {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Unauthorized");
    }

    await prisma.forumTopic.delete({ where: { id } });
    revalidatePath("/forum");
    revalidatePath("/admin/forum");
}

