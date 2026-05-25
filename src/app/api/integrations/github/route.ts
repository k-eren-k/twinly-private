import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/github";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // Handle callback (if code or error constitutes a return from provider)
    if (code || error) {

        if (error) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=github_denied", req.url));
        }

        if (!code) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=no_code", req.url));
        }

        try {
            // Exchange code for tokens
            const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    client_id: GITHUB_CLIENT_ID,
                    client_secret: GITHUB_CLIENT_SECRET,
                    code,
                    redirect_uri: REDIRECT_URI,
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("GitHub token error:", tokens);
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            // Fetch GitHub Profile to get username if needed
            const userResponse = await fetch("https://api.github.com/user", {
                headers: {
                    Authorization: `Bearer ${tokens.access_token}`,
                },
            });
            const githubUser = await userResponse.json();


            // Save tokens to database
            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    githubConnected: true,
                    githubAccessToken: tokens.access_token,
                    // GitHub tokens don't usually expire for OAuth apps unless configured, but we can store if provided
                    githubUsername: githubUser.login,
                },
            });

            return NextResponse.redirect(new URL("/dashboard/integrations?success=github", req.url));
        } catch (error) {
            console.error("GitHub OAuth error:", error);
            return NextResponse.redirect(new URL("/dashboard/integrations?error=github_error", req.url));
        }
    }

    // Start OAuth flow
    if (!GITHUB_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    const authUrl = new URL("https://github.com/login/oauth/authorize");
    authUrl.searchParams.set("client_id", GITHUB_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("scope", "read:user repo"); // Scopes for reading user and repos
    authUrl.searchParams.set("state", "twinly_github_auth");

    return NextResponse.redirect(authUrl.toString());
}

