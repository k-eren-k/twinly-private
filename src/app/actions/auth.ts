"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { signupSchema, type SignupInput, type LoginInput } from "@/lib/validations";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { sanitizeInput } from "@/lib/input-sanitizer";
import { logSecurityEvent } from "@/lib/security-logger";
import { headers, cookies } from "next/headers";
import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/mail";
import { nanoid } from "nanoid";
import * as crypto from "crypto";
import { authenticator } from "@/lib/totp";

// Common passwords blacklist
const COMMON_PASSWORDS = [
    "password123", "qwerty1234", "letmein123", "welcome123",
    "admin12345", "123456789a", "password1!", "iloveyou12",
    "monkey1234", "dragon1234", "master1234", "sunshine12"
];

const registerSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username must be at most 30 characters")
        .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
    password: z
        .string()
        .min(10, "Password must be at least 10 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~]/, "Password must contain at least one special character")
        .refine((password) => {
            return !COMMON_PASSWORDS.some(common =>
                password.toLowerCase().includes(common.toLowerCase())
            );
        }, "Password is too common, please choose a stronger one"),
    gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Get client IP from headers
async function getClientIP(): Promise<string> {
    const headersList = await headers();
    const forwarded = headersList.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const realIP = headersList.get("x-real-ip");
    if (realIP) return realIP;
    return "unknown";
}

export async function registerUser(data: RegisterInput) {
    const ip = await getClientIP();

    // Check rate limit
    const rateLimit = await checkRateLimit(ip, "signup");
    if (!rateLimit.success) {
        await logSecurityEvent("RATE_LIMIT_HIT", ip, { action: "signup", remaining: rateLimit.remaining });
        return { success: false, error: rateLimit.message };
    }

    // Sanitize input
    const nameSanitized = sanitizeInput(data.name);
    const usernameSanitized = sanitizeInput(data.username);

    if (!nameSanitized.safe || !usernameSanitized.safe) {
        await logSecurityEvent("XSS_ATTEMPT", ip, {
            threats: [...nameSanitized.threats, ...usernameSanitized.threats]
        });
        return { success: false, error: "Invalid characters detected in input" };
    }

    const parsed = registerSchema.safeParse({
        ...data,
        name: nameSanitized.sanitized,
        username: usernameSanitized.sanitized,
    });

    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { name, email, username, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const normalizedUsername = username.toLowerCase();

    try {
        // Check if email already exists
        const existingEmail = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (existingEmail) {
            return { success: false, error: "An account with this email already exists" };
        }

        // Check if username already exists
        const existingUsername = await prisma.user.findUnique({
            where: { username: normalizedUsername },
        });

        if (existingUsername) {
            return { success: false, error: "This username is already taken" };
        }

        // Hash password with bcrypt (cost factor 12 for better security)
        const hashedPassword = await bcrypt.hash(password, 12);

        // Generate verification code (6 digit numeric)
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email: normalizedEmail,
                username: normalizedUsername,
                password: hashedPassword,
                verificationToken: verificationCode,
                verificationTokenExpires: expires,
                isPremium: true,
                subscriptionType: "pro",
                subscriptionEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                profile: {
                    create: {
                        bio: "",
                        headline: "",
                        isPublic: true,
                        gender: data.gender || null,
                        avatarUrl: (() => {
                            if (data.gender === "male") {
                                const num = Math.floor(Math.random() * 5) + 1;
                                return `https://twinly.me/avatars/erkek${num}.png`;
                            } else if (data.gender === "female") {
                                const num = Math.floor(Math.random() * 5) + 1;
                                return `https://twinly.me/avatars/kız${num}.png`;
                            }
                            return "https://twinly.me/avatars/default.png";
                        })()
                    },
                },
                subscription: {
                    create: {
                        plan: "pro",
                        status: "active",
                        amount: 0,
                        currency: "USD",
                        interval: "monthly",
                        currentPeriodStart: new Date(),
                        currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                        trialStart: new Date(),
                        trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                    }
                }
            },
        });

        // Send verification email
        await sendVerificationEmail(normalizedEmail, verificationCode);

        await logSecurityEvent("SIGNUP_SUCCESS", ip, { userId: user.id });
        return { success: true, userId: user.id, requiresVerification: true };
    } catch (error) {
        console.error("Registration error:", error);
        await logSecurityEvent("SIGNUP_FAILURE", ip, { error: "Registration process failed" });
        return { success: false, error: "An unexpected error occurred. Please try again." };
    }
}

/**
 * Verifies email with the provided OTP
 */
export async function verifyEmail(email: string, code: string) {
    const ip = await getClientIP();

    try {
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        });

        if (!user) return { success: false, error: "User not found" };
        if (user.emailVerified) return { success: true, message: "Email already verified" };

        if (user.verificationToken !== code) {
            return { success: false, error: "Invalid verification code" };
        }

        if (user.verificationTokenExpires && user.verificationTokenExpires < new Date()) {
            return { success: false, error: "Verification code has expired" };
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerified: new Date(),
                verificationToken: null,
                verificationTokenExpires: null,
            }
        });

        await logSecurityEvent("EMAIL_VERIFIED", ip, { userId: user.id });
        return { success: true };
    } catch (error) {
        console.error("Verification error:", error);
        return { success: false, error: "Failed to verify email" };
    }
}

/**
 * Resends verification code to the user
 */
export async function resendVerificationCode(email: string) {
    const ip = await getClientIP();

    try {
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        });

        if (!user) return { success: false, error: "User not found" };
        if (user.emailVerified) return { success: false, error: "Email already verified" };

        // Generate new 6 digit numeric code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await prisma.user.update({
            where: { id: user.id },
            data: {
                verificationToken: verificationCode,
                verificationTokenExpires: expires,
            }
        });

        // Send verification email
        await sendVerificationEmail(user.email, verificationCode);

        await logSecurityEvent("VERIFICATION_RESENT", ip, { userId: user.id });
        return { success: true };
    } catch (error) {
        console.error("Resend verification error:", error);
        return { success: false, error: "Failed to resend verification code" };
    }
}

/**
 * Requests a password reset link
 */
export async function requestPasswordReset(email: string) {
    const ip = await getClientIP();

    try {
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        });

        console.log(`Password reset requested for: ${email}`);

        if (!user) {
            console.log(`User not found for password reset: ${email}`);
            // Return success even if user not found for security (prevent email enum)
            return { success: true, message: "If an account exists, a reset link has been sent." };
        }

        console.log(`Found user: ${user.username} (${user.id})`);

        // Generate reset token
        const resetToken = (await import("crypto")).randomBytes(32).toString("hex");
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: resetToken,
                resetPasswordTokenExpires: expires,
            }
        });

        console.log(`Reset token generated and saved for user: ${user.id}`);

        const mailResult = await sendPasswordResetEmail(user.email, resetToken);
        console.log(`Mail result for ${user.email}:`, mailResult);

        await logSecurityEvent("PASSWORD_RESET_REQUESTED", ip, { userId: user.id });
        return { success: true, message: "Reset link sent to your email." };
    } catch (error) {
        console.error("Password reset request error:", error);
        return { success: false, error: "Failed to send reset link" };
    }
}

/**
 * Completes password reset with token
 */
export async function completePasswordReset(token: string, newPassword: RegisterInput["password"]) {
    const ip = await getClientIP();

    try {
        const user = await prisma.user.findFirst({
            where: {
                resetPasswordToken: token,
                resetPasswordTokenExpires: { gt: new Date() }
            }
        });

        if (!user) {
            return { success: false, error: "Invalid or expired reset token" };
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordTokenExpires: null,
            }
        });

        await logSecurityEvent("PASSWORD_RESET_COMPLETED", ip, { userId: user.id });
        return { success: true };
    } catch (error) {
        console.error("Password reset error:", error);
        return { success: false, error: "Failed to reset password" };
    }
}

export async function checkUsernameAvailability(username: string) {
    const sanitized = sanitizeInput(username);
    if (!sanitized.safe) {
        return { available: false, message: "Invalid characters in username" };
    }

    const normalizedUsername = sanitized.sanitized.toLowerCase();

    if (!/^[a-zA-Z0-9_-]+$/.test(username) || username.length < 3) {
        return { available: false, message: "Invalid username format" };
    }

    const existing = await prisma.user.findUnique({
        where: { username: normalizedUsername },
    });

    return {
        available: !existing,
        message: existing ? "Username is taken" : "Username is available",
    };
}

export async function loginUser(data: LoginInput) {
    const ip = await getClientIP();

    // Check rate limit
    const rateLimit = await checkRateLimit(ip, "login");
    if (!rateLimit.success) {
        await logSecurityEvent("RATE_LIMIT_HIT", ip, { action: "login", remaining: rateLimit.remaining });
        return { success: false, error: rateLimit.message };
    }

    // Sanitize email
    const emailSanitized = sanitizeInput(data.email);
    if (!emailSanitized.safe) {
        await logSecurityEvent("XSS_ATTEMPT", ip, { threats: emailSanitized.threats });
        return { success: false, error: "Invalid email format" };
    }

    const normalizedEmail = emailSanitized.sanitized.toLowerCase();

    try {
        // Manually check user credentials and verification status
        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (!user) {
            await logSecurityEvent("LOGIN_FAILURE", ip, { email: normalizedEmail, reason: "User not found" });
            return { success: false, error: "Invalid credentials" };
        }

        if (!user.password) {
            await logSecurityEvent("LOGIN_FAILURE", ip, { email: normalizedEmail, reason: "Social account, no password set" });
            return { success: false, error: "Invalid credentials" };
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.password);
        if (!isPasswordValid) {
            await logSecurityEvent("LOGIN_FAILURE", ip, { email: normalizedEmail, reason: "Invalid password" });
            return { success: false, error: "Invalid credentials" };
        }

        // Check if email is verified (Admin accounts bypass this check)
        if (!user.emailVerified && !user.isAdmin) {
            // Automatically resend verification code
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
            const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    verificationToken: verificationCode,
                    verificationTokenExpires: expires,
                }
            });

            await sendVerificationEmail(user.email, verificationCode);
            await logSecurityEvent("VERIFICATION_RESENT", ip, { userId: user.id, trigger: "login_attempt" });

            return { success: false, error: "EMAIL_NOT_VERIFIED" };
        }

        // Check if 2FA is enabled
        if (user.twoFactorEnabled) {
            if (!data.twoFactorCode) {
                // Generate and send a 6-digit code via email as well
                const twoFactorEmailCode = Math.floor(100000 + Math.random() * 900000).toString();
                const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        verificationToken: twoFactorEmailCode,
                        verificationTokenExpires: expires,
                    }
                });

                const { sendTwoFactorEmail } = await import("@/lib/mail");
                await sendTwoFactorEmail(user.email, twoFactorEmailCode);

                return { success: false, error: "2FA_REQUIRED", requires2FA: true, email: data.email, password: data.password };
            }
            // Code is present, we'll let signIn handle the verification
        }

        // Set remember_me cookie based on user preference
        try {
            const cookieStore = await cookies();
            if (data.rememberMe) {
                cookieStore.set("remember_me", "true", {
                    maxAge: 30 * 24 * 60 * 60, // 30 days
                    path: "/",
                    httpOnly: true,
                    sameSite: "lax",
                    secure: process.env.NODE_ENV === "production",
                });
            } else {
                cookieStore.set("remember_me", "false", {
                    path: "/",
                    httpOnly: true,
                    sameSite: "lax",
                    secure: process.env.NODE_ENV === "production",
                });
            }
        } catch (cookieErr) {
            console.error("Error setting remember_me cookie:", cookieErr);
        }

        // Proceed to call Auth.js signIn
        // In Server Actions, we usually let it redirect automatically
        await signIn("credentials", {
            email: normalizedEmail,
            password: data.password,
            twoFactorCode: data.twoFactorCode,
            redirectTo: "/dashboard",
        });

        return { success: true };
    } catch (error: any) {
        // IMPORTANT: Re-throw NEXT_REDIRECT errors so Next.js can handle the redirect
        if (error?.message === "NEXT_REDIRECT" || error?.digest?.startsWith("NEXT_REDIRECT")) {
            throw error;
        }

        console.error("Login Error Details:", {
            message: error?.message,
            stack: error?.stack,
            digest: error?.digest,
            error: error
        });
        
        // Handle specific Auth.js errors if possible
        if (error?.type === "CredentialsSignin") {
            return { success: false, error: "Invalid credentials" };
        }

        return { 
            success: false, 
            error: error?.message || "An unexpected error occurred" 
        };
    }
}

export async function logoutAction() {
    await signOut({ redirectTo: "/" });
}

