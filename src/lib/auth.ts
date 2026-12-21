import { authenticator } from "@/lib/totp";
import { z } from "zod";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";
import { authConfig } from "@/lib/auth.config";
import { sendLoginAlert } from "@/lib/mail";
import { headers } from "next/headers";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
    twoFactorCode: z.string().optional(),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    adapter: PrismaAdapter(prisma),
    secret: process.env.NEXTAUTH_SECRET,
    events: {
        async createUser({ user }) {
            // When an OAuth user is created, automatically create their Profile
            try {
                const existingProfile = await prisma.profile.findUnique({
                    where: { userId: user.id }
                });

                if (!existingProfile) {
                    await prisma.profile.create({
                        data: {
                            userId: user.id,
                            avatarUrl: user.image || "https://twinly.me/avatars/default.png",
                            bio: "",
                            headline: "",
                            isPublic: true,
                        }
                    });
                }
            } catch (error) {
                console.error("Error creating profile for new OAuth user:", error);
            }
        }
    },
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            profile(profile) {
                const cleanName = (profile.name || profile.email.split('@')[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
                return {
                    id: profile.sub,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    username: `${cleanName}${Math.floor(Math.random() * 1000)}`,
                    emailVerified: profile.email_verified ? new Date() : null,
                    isAdmin: false,
                }
            }
        }),
        GitHub({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            profile(profile) {
                const cleanName = (profile.name || profile.login).toLowerCase().replace(/[^a-z0-9]/g, '');
                return {
                    id: profile.id.toString(),
                    name: profile.name || profile.login,
                    email: profile.email!,
                    image: profile.avatar_url,
                    username: `${cleanName}${Math.floor(Math.random() * 1000)}`,
                    emailVerified: new Date(), // GitHub emails are usually verified
                    isAdmin: false,
                }
            }
        }),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
                twoFactorCode: { label: "2FA Code", type: "text" },
            },
            async authorize(credentials) {
                console.log("Auth attempt with credentials:", { email: credentials?.email });

                const parsed = loginSchema.safeParse(credentials);
                if (!parsed.success) {
                    console.log("Validation failed:", parsed.error.issues);
                    return null;
                }

                const { email, password, twoFactorCode } = parsed.data;

                const user = await prisma.user.findUnique({
                    where: { email: email.toLowerCase() },
                    include: { profile: true }
                });

                if (!user) {
                    console.log("User not found for email:", email);
                    return null;
                }

                console.log("User found:", user.email, "Checking password...");

                // OAuth hesaplarının şifresi yoktur
                const isPasswordValid = !!user.password && (await bcrypt.compare(password, user.password));
                console.log("Password valid:", isPasswordValid);

                if (!isPasswordValid) {
                    return null;
                }

                if (!user.emailVerified && !user.isAdmin) {
                    throw new Error("EMAIL_NOT_VERIFIED");
                }

                // Check 2FA if enabled
                if (user.twoFactorEnabled) {
                    if (!twoFactorCode) {
                        throw new Error("2FA_REQUIRED");
                    }

                    let isValid2FA = false;

                    // 1. Try TOTP (Authenticator App)
                    if (user.twoFactorSecret) {
                        isValid2FA = authenticator.verify({
                            token: twoFactorCode,
                            secret: user.twoFactorSecret
                        });
                    }

                    // 2. Try Email Code (Fallback)
                    if (!isValid2FA && user.verificationToken === twoFactorCode) {
                        if (user.verificationTokenExpires && user.verificationTokenExpires > new Date()) {
                            isValid2FA = true;
                            // Clear the token after use
                            try {
                                await prisma.user.update({
                                    where: { id: user.id },
                                    data: {
                                        verificationToken: null,
                                        verificationTokenExpires: null,
                                    }
                                });
                            } catch (e) {
                                console.error("Error clearing 2FA token:", e);
                            }
                        }
                    }

                    // 3. Try Recovery Codes
                    if (!isValid2FA && user.twoFactorRecoveryCodes) {
                        const recoveryCodes: string[] = JSON.parse(user.twoFactorRecoveryCodes);
                        const codeToVerify = twoFactorCode!;
                        const matchedIndex = (await Promise.all(
                            recoveryCodes.map(hashed => bcrypt.compare(codeToVerify, hashed))
                        )).indexOf(true);

                        if (matchedIndex !== -1) {
                            isValid2FA = true;
                            // Remove used recovery code
                            try {
                                const updatedCodes = recoveryCodes.filter((_, i) => i !== matchedIndex);
                                await prisma.user.update({
                                    where: { id: user.id },
                                    data: { twoFactorRecoveryCodes: JSON.stringify(updatedCodes) }
                                });
                            } catch (e) {
                                console.error("Error removing recovery code:", e);
                            }
                        }
                    }

                    console.log("2FA Check - isValid2FA:", isValid2FA, "User ID:", user.id);

                    if (!isValid2FA) {
                        console.log("Invalid 2FA or recovery code for user:", user.id);
                        return null;
                    }
                }

                console.log("Authorization Successful for:", user.email);

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    username: user.username,
                    isAdmin: user.isAdmin,
                };
            },
        }),
    ],
    callbacks: {
        ...authConfig.callbacks,
        async signIn({ user, account, profile, email, credentials }) {
            try {
                if (user) {
                    sendLoginAlert(user.email!, user.name || "User").catch(console.error);
                }

                if (user?.id) {
                    try {
                        const reqHeaders = await headers();
                        const ip = reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip") || "unknown";
                        const userAgent = reqHeaders.get("user-agent") || "unknown";
                        
                        const isMobile = userAgent.toLowerCase().includes("mobile");
                        const os = userAgent.includes("Windows") ? "Windows" : userAgent.includes("Mac OS") ? "MacOS" : userAgent.includes("Linux") ? "Linux" : "Unknown OS";
                        const browser = userAgent.includes("Chrome") ? "Chrome" : userAgent.includes("Firefox") ? "Firefox" : userAgent.includes("Safari") ? "Safari" : "Unknown Browser";
                        const deviceInfo = JSON.stringify({ os, browser, isMobile });

                        const { randomUUID } = await import("crypto");
                        const fakeToken = randomUUID();
                        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

                        await prisma.session.create({
                             data: {
                                 userId: user.id,
                                 sessionToken: fakeToken,
                                 ipAddress: ip as string,
                                 userAgent: userAgent as string,
                                 deviceInfo: deviceInfo,
                                 location: "Unknown",
                                 expiresAt: expiresAt,
                                 expires: expiresAt
                             }
                        });

                        (user as any).sessionId = fakeToken;
                    } catch (sessionErr) {
                        console.error("Manual session creation failed:", sessionErr);
                    }
                }
            } catch (err) {
                console.error("Error in signIn callback:", err);
            }
            return true;
        }
    }
});

