"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { blockIP, unblockIP, getBlockedIPs } from "@/lib/ddos-protection";
import { getSecurityEvents, getSecurityStats, logSecurityEvent } from "@/lib/security-logger";
import { headers } from "next/headers";

// ============== User Management ==============

export async function getUsers(filters?: {
    search?: string;
    subscriptionType?: string;
    isBanned?: boolean;
    isAdmin?: boolean;
}) {
    const where: Record<string, unknown> = {};

    if (filters?.search) {
        where.OR = [
            { name: { contains: filters.search } },
            { email: { contains: filters.search } },
            { username: { contains: filters.search } }
        ];
    }

    if (filters?.subscriptionType && filters.subscriptionType !== "all") {
        where.subscriptionType = filters.subscriptionType;
    }

    if (filters?.isBanned !== undefined) {
        where.isBanned = filters.isBanned;
    }

    if (filters?.isAdmin !== undefined) {
        where.isAdmin = filters.isAdmin;
    }

    const users = await prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            email: true,
            name: true,
            username: true,
            isPremium: true,
            isAdmin: true,
            subscriptionType: true,
            subscriptionEndsAt: true,
            isBanned: true,
            banReason: true,
            banExpiresAt: true,
            bannedAt: true,
            lastLoginAt: true,
            lastLoginIp: true,
            createdAt: true,
            _count: {
                select: { supportTickets: true, forumTopics: true, forumReplies: true }
            }
        }
    });

    return users;
}

export async function getUserById(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            profile: true,
            _count: {
                select: {
                    supportTickets: true,
                    forumTopics: true,
                    forumReplies: true,
                    knowledgeBlocks: true
                }
            }
        }
    });
    return user;
}

// ============== Subscription Management ==============

export async function updateUserSubscription(userId: string, data: {
    subscriptionType: string;
    subscriptionEndsAt?: Date | null;
}) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const isPremium = data.subscriptionType !== "free";

    const user = await prisma.user.update({
        where: { id: userId },
        data: {
            subscriptionType: data.subscriptionType,
            subscriptionEndsAt: data.subscriptionEndsAt,
            isPremium
        }
    });

    revalidatePath("/admin/users");
    return user;
}

// ============== Admin Role Management ==============

export async function toggleUserAdmin(userId: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const updated = await prisma.user.update({
        where: { id: userId },
        data: { isAdmin: !user.isAdmin }
    });

    revalidatePath("/admin/users");
    return updated;
}

// ============== Ban Management ==============

export async function banUser(userId: string, data: {
    reason: string;
    expiresAt?: Date | null; // null = permanent
}) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const user = await prisma.user.update({
        where: { id: userId },
        data: {
            isBanned: true,
            banReason: data.reason,
            banExpiresAt: data.expiresAt,
            bannedAt: new Date(),
            bannedBy: session.user.id
        }
    });

    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";

    await logSecurityEvent("USER_BLOCKED", ip, {
        userId: userId,
        reason: data.reason,
        expiresAt: data.expiresAt,
        bannedBy: session.user.id
    });

    revalidatePath("/admin/users");
    return user;
}

export async function unbanUser(userId: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    const user = await prisma.user.update({
        where: { id: userId },
        data: {
            isBanned: false,
            banReason: null,
            banExpiresAt: null,
            bannedAt: null,
            bannedBy: null
        }
    });

    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";

    await logSecurityEvent("USER_UNBLOCKED", ip, {
        userId: userId,
        unbannedBy: session.user.id
    });

    revalidatePath("/admin/users");
    return user;
}

export async function updateUserDetails(userId: string, data: {
    name?: string;
    email?: string;
    username?: string;
    password?: string;
}) {
    const session = await auth();
    if (!(await prisma.user.findUnique({ where: { id: session?.user?.id || "" } }))?.isAdmin) {
        throw new Error("Unauthorized");
    }

    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email.toLowerCase();
    if (data.username) updateData.username = data.username.toLowerCase();
    if (data.password) {
        const bcrypt = require("bcryptjs");
        updateData.password = await bcrypt.hash(data.password, 12);
    }

    const user = await prisma.user.update({
        where: { id: userId },
        data: updateData
    });

    revalidatePath("/admin/users");
    return user;
}

// ============== Account Deletion ==============

export async function deleteUser(userId: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    // Don't allow deleting own account from admin panel
    if (session.user.id === userId) {
        throw new Error("Cannot delete your own account from admin panel");
    }

    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin/users");
}

// ============== IP Ban Management ==============

export async function getIPBans() {
    const bans = await prisma.iPBan.findMany({
        orderBy: { createdAt: "desc" }
    });
    return bans;
}

export async function banIP(ip: string, data: {
    reason?: string;
    expiresAt?: Date | null;
}) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    // Add to database
    const ban = await prisma.iPBan.upsert({
        where: { ip },
        update: {
            reason: data.reason,
            expiresAt: data.expiresAt,
            bannedBy: session.user.id
        },
        create: {
            ip,
            reason: data.reason,
            expiresAt: data.expiresAt,
            bannedBy: session.user.id
        }
    });

    // Add to in-memory block list
    const duration = data.expiresAt
        ? Math.floor((data.expiresAt.getTime() - Date.now()) / 1000)
        : 999999999; // Permanent
    await blockIP(ip, duration);

    const headersList = await headers();
    const adminIp = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";

    await logSecurityEvent("IP_BLOCKED", ip, {
        reason: data.reason,
        expiresAt: data.expiresAt,
        bannedBy: session.user.id,
        adminIp: adminIp
    });

    revalidatePath("/admin/users");
    return ban;
}

export async function unbanIP(ip: string) {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");

    await prisma.iPBan.delete({ where: { ip } }).catch(() => { });
    await unblockIP(ip);

    const headersList = await headers();
    const adminIp = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";

    await logSecurityEvent("IP_UNBLOCKED", ip, {
        unbannedBy: session.user.id,
        adminIp: adminIp
    });

    revalidatePath("/admin/users");
}

// ============== Security Logs ==============

export async function getSecurityLogs(filters?: {
    type?: string;
    severity?: string;
    ip?: string;
    limit?: number;
}) {
    // Get from in-memory security logger
    const events = await getSecurityEvents({
        type: filters?.type as never,
        severity: filters?.severity as never,
        ip: filters?.ip,
        limit: filters?.limit || 100
    });

    return events;
}

export async function getSecurityDashboard() {
    const [stats, blockedIPs] = await Promise.all([
        getSecurityStats(3600000), // Last hour
        getBlockedIPs()
    ]);

    return {
        ...stats,
        blockedIPCount: blockedIPs.length,
        blockedIPs: blockedIPs.slice(0, 20) // Top 20
    };
}

// ============== Admin Stats ==============

export async function getAdminUserStats() {
    const [
        totalUsers,
        premiumUsers,
        bannedUsers,
        admins
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { isPremium: true } }),
        prisma.user.count({ where: { isBanned: true } }),
        prisma.user.count({ where: { isAdmin: true } })
    ]);

    return { totalUsers, premiumUsers, bannedUsers, admins };
}

