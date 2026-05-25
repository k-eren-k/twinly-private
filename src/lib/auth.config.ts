import type { NextAuthConfig } from "next-auth";

export const authConfig = {
    pages: {
        signIn: "/auth/login",
        signOut: "/",
        error: "/auth/login",
    },
    secret: process.env.NEXTAUTH_SECRET,
    trustHost: true,
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
        updateAge: 24 * 60 * 60, // 24 hours
    },
    cookies: {
        sessionToken: {
            name: process.env.NODE_ENV === "production"
                ? "__Secure-next-auth.session-token"
                : "next-auth.session-token",
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure: process.env.NODE_ENV === "production",
            },
        },
        csrfToken: {
            name: process.env.NODE_ENV === "production"
                ? "__Host-next-auth.csrf-token"
                : "next-auth.csrf-token",
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure: process.env.NODE_ENV === "production",
            },
        },
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user?.id;
            const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
            const isOnAuth = nextUrl.pathname.startsWith("/auth/login") || nextUrl.pathname.startsWith("/auth/signup");

            if (isOnDashboard) {
                if (isLoggedIn) return true;
                return false; // Redirect to login
            }

            if (isOnAuth && isLoggedIn) {
                return Response.redirect(new URL("/dashboard", nextUrl));
            }

            return true;
        },
        async jwt({ token, user, trigger, session }) {
            if (user) {
                console.log("JWT Callback - User logged in:", user.email);
                token.id = user.id;
                token.username = user.username;
                token.isAdmin = (user as any).isAdmin;
                token.sessionId = (user as any).sessionId;
            }
            if (trigger === "update" && session) {
                return { ...token, ...session.user };
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                console.log("Session Callback - Token found for ID:", token.id);
                session.user = session.user || {} as any;
                session.user.id = token.id as string;
                session.user.username = token.username as string;
                session.user.isAdmin = token.isAdmin as boolean;
                (session.user as any).sessionId = token.sessionId as string;
            }
            return session;
        },
    },
    providers: [], // Providers are configured in auth.ts
} satisfies NextAuthConfig;


