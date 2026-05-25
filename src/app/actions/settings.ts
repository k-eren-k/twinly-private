"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { sanitizeInput } from "@/lib/input-sanitizer";
import { logSecurityEvent } from "@/lib/security-logger";
import { headers } from "next/headers";
import { authenticator } from "@/lib/totp";
import crypto from "crypto";

async function getClientIP(): Promise<string> {
    const headersList = await headers();
    const forwarded = headersList.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const realIP = headersList.get("x-real-ip");
    if (realIP) return realIP;
    return "unknown";
}

// getSessionTokenFromCookies was removed as session matching now uses sessionId from NextAuth JWT

// ============== Profile Settings ==============

export async function updateProfile(data: { 
    name: string; 
    username: string;
    phone?: string;
    headline?: string;
    location?: string;
}) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    // Sanitize input
    const nameSanitized = sanitizeInput(data.name);
    const usernameSanitized = sanitizeInput(data.username);
    const phoneSanitized = sanitizeInput(data.phone || "");
    const headlineSanitized = sanitizeInput(data.headline || "");
    const locationSanitized = sanitizeInput(data.location || "");

    if (!nameSanitized.safe || !usernameSanitized.safe || !phoneSanitized.safe || !headlineSanitized.safe || !locationSanitized.safe) {
        await logSecurityEvent("XSS_ATTEMPT", ip, {
            threats: [
                ...nameSanitized.threats, 
                ...usernameSanitized.threats,
                ...phoneSanitized.threats,
                ...headlineSanitized.threats,
                ...locationSanitized.threats
            ],
            userId: session.user.id
        });
        return { success: false, error: "Invalid characters detected in input" };
    }

    const { sanitized: name } = nameSanitized;
    const { sanitized: username } = usernameSanitized;
    const normalizedUsername = username.toLowerCase();

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
        where: { username: normalizedUsername },
    });

    if (existingUsername && existingUsername.id !== session.user.id) {
        return { success: false, error: "This username is already taken" };
    }

    // Update User and Profile
    const user = await prisma.user.update({
        where: { id: session.user.id },
        data: {
            name,
            username: normalizedUsername,
            profile: {
                upsert: {
                    create: {
                        phone: phoneSanitized.sanitized,
                        headline: headlineSanitized.sanitized,
                        location: locationSanitized.sanitized,
                    },
                    update: {
                        phone: phoneSanitized.sanitized,
                        headline: headlineSanitized.sanitized,
                        location: locationSanitized.sanitized,
                    }
                }
            }
        },
        include: { profile: true }
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    return { success: true, user };
}

export async function updatePreferences(data: {
    currency?: string;
    timezone?: string;
    dateFormat?: string;
    systemAlertsEnabled?: boolean;
    marketingEmailsEnabled?: boolean;
}) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    await prisma.profile.upsert({
        where: { userId: session.user.id },
        create: {
            userId: session.user.id,
            ...data
        },
        update: {
            ...data
        }
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
}

// ============== Security Settings ==============

export async function changePassword(data: { currentPassword: string; newPassword: string }) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id }
    });

    if (!user || !user.password) {
        return { success: false, error: "User not found or no password set" };
    }

    const isPasswordValid = await bcrypt.compare(data.currentPassword, user.password);
    if (!isPasswordValid) {
        await logSecurityEvent("PASSWORD_CHANGE", ip, { userId: session.user.id, reason: "Invalid current password", success: false });
        return { success: false, error: "Current password is incorrect" };
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 12);

    await prisma.user.update({
        where: { id: session.user.id },
        data: {
            password: hashedPassword
        }
    });

    await logSecurityEvent("PASSWORD_CHANGE", ip, { userId: session.user.id, success: true });

    return { success: true };
}

// ============== Account Deletion ==============

export async function deleteAccount(data: { passwordConfirmation: string }) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id }
    });

    if (!user || !user.password) {
        return { success: false, error: "User not found or no password set" };
    }

    const isPasswordValid = await bcrypt.compare(data.passwordConfirmation, user.password);
    if (!isPasswordValid) {
        await logSecurityEvent("SUSPICIOUS_ACTIVITY", ip, { userId: session.user.id, reason: "Invalid password confirmation for account deletion", success: false });
        return { success: false, error: "Password confirmation is incorrect" };
    }

    // Attempting cascading deletion
    await prisma.user.delete({
        where: { id: session.user.id }
    });

    await logSecurityEvent("ADMIN_ACTION", ip, { userId: session.user.id, action: "ACCOUNT_DELETED" });

    // Assuming we do a client-side logout or redirect
    return { success: true };
}

export async function exportUserData() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            profile: true,
            knowledgeBlocks: true,
        }
    });

    if (!user) {
        return { success: false, error: "User not found" };
    }

    const { password, twoFactorSecret, twoFactorRecoveryCodes, ...safeUser } = user;

    return { success: true, data: safeUser };
}

// ============== Two-Factor Authentication ==============

export async function setup2FA() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { twoFactorEnabled: true, twoFactorSecret: true, email: true }
    });

    if (!user) {
        return { success: false, error: "User not found" };
    }

    if (user.twoFactorEnabled) {
        return { success: false, error: "2FA is already enabled" };
    }

    // Generate new secret
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.email || session.user.email || "", "Twinly", secret);
    
    // Generate QR code on the server side to avoid client-side build/import issues
    const QRCode = (await import("qrcode")).default;
    const qrCodeDataUrl = await QRCode.toDataURL(otpauth);

    // Store secret temporarily (not enabled yet)
    await prisma.user.update({
        where: { id: session.user.id },
        data: { twoFactorSecret: secret }
    });

    await logSecurityEvent("SUSPICIOUS_ACTIVITY", ip, { userId: session.user.id, action: "2FA_SETUP_START" });

    return { success: true, secret, qrCodeDataUrl };
}

export async function enable2FA(code: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { twoFactorEnabled: true, twoFactorSecret: true }
    });

    if (!user || !user.twoFactorSecret) {
        return { success: false, error: "2FA setup not started" };
    }

    if (user.twoFactorEnabled) {
        return { success: false, error: "2FA is already enabled" };
    }

    // Verify the code
    const isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });

    if (!isValid) {
        await logSecurityEvent("LOGIN_FAILURE", ip, { userId: session.user.id, reason: "Invalid code" });
        return { success: false, error: "Invalid verification code" };
    }

    // Generate recovery codes
    const recoveryCodes = Array.from({ length: 10 }, () =>
        crypto.randomBytes(5).toString('hex').toUpperCase()
    );
    const hashedRecoveryCodes = await Promise.all(
        recoveryCodes.map(code => bcrypt.hash(code, 10))
    );

    // Enable 2FA
    await prisma.user.update({
        where: { id: session.user.id },
        data: {
            twoFactorEnabled: true,
            twoFactorRecoveryCodes: JSON.stringify(hashedRecoveryCodes)
        }
    });

    await logSecurityEvent("ADMIN_ACTION", ip, { userId: session.user.id, action: "2FA_ENABLED" });

    revalidatePath("/dashboard/settings");
    return { success: true, recoveryCodes };
}

export async function generateNewRecoveryCodes() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { twoFactorEnabled: true }
    });

    if (!user || !user.twoFactorEnabled) {
        return { success: false, error: "2FA is not enabled" };
    }

    const recoveryCodes = Array.from({ length: 10 }, () =>
        crypto.randomBytes(5).toString('hex').toUpperCase()
    );
    const hashedRecoveryCodes = await Promise.all(
        recoveryCodes.map(code => bcrypt.hash(code, 10))
    );

    await prisma.user.update({
        where: { id: session.user.id },
        data: {
            twoFactorRecoveryCodes: JSON.stringify(hashedRecoveryCodes)
        }
    });

    await logSecurityEvent("ADMIN_ACTION", ip, { userId: session.user.id, action: "RECOVERY_CODES_REGENERATED" });

    return { success: true, recoveryCodes };
}

export async function disable2FA(code: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const ip = await getClientIP();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { twoFactorEnabled: true, twoFactorSecret: true }
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
        return { success: false, error: "2FA is not enabled" };
    }

    // Verify the code before disabling
    const isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });

    if (!isValid) {
        await logSecurityEvent("LOGIN_FAILURE", ip, { userId: session.user.id, reason: "Invalid code" });
        return { success: false, error: "Invalid verification code" };
    }

    // Disable 2FA
    await prisma.user.update({
        where: { id: session.user.id },
        data: { twoFactorEnabled: false, twoFactorSecret: null }
    });

    await logSecurityEvent("ADMIN_ACTION", ip, { userId: session.user.id, action: "2FA_DISABLED" });

    revalidatePath("/dashboard/settings");
    return { success: true };
}

export async function getActiveSessions() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const currentSessionId = (session.user as any).sessionId;
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") ?? "";

    const storedSessions = await prisma.session.findMany({
        where: {
            userId: session.user.id,
            expires: { gt: new Date() }
        },
        orderBy: { lastActivity: "desc" },
        take: 10
    });

    return storedSessions.map((record: any) => {
        let device = null;
        try {
            device = record.deviceInfo ? JSON.parse(record.deviceInfo) : null;
        } catch {
            device = null;
        }

        const tokenMatch = currentSessionId ? record.sessionToken === currentSessionId : false;
        
        return {
            id: record.id,
            deviceInfo: device,
            ipAddress: record.ipAddress,
            location: record.location,
            userAgent: record.userAgent,
            lastActivity: record.lastActivity ? record.lastActivity.toISOString() : null,
            current: Boolean(tokenMatch)
        };
    });
}

export async function revokeSession(sessionId: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const target = await prisma.session.findUnique({
        where: { id: sessionId }
    });

    if (!target || target.userId !== session.user.id) {
        return { success: false, error: "Session not found" };
    }

    await prisma.session.delete({
        where: { id: sessionId }
    });

    return { success: true };
}

export async function revokeAllSessions() {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const currentSessionId = (session.user as any).sessionId;

    await prisma.session.updateMany({
        where: {
            userId: session.user.id,
            sessionToken: { not: currentSessionId }
        },
        data: {
            expires: new Date(),
            expiresAt: new Date()
        }
    });

    return { success: true };
}
