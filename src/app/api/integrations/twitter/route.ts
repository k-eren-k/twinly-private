import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID;
const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/twitter";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // Handle callback
    if (code || error) {

        if (error) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=twitter_denied", req.url));
        }

        if (!code) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=no_code", req.url));
        }

        try {
            // Basic Auth for token endpoint
            const basicAuth = Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`).toString('base64');

            // Exchange code for tokens
            const tokenResponse = await fetch("https://api.twitter.com/2/oauth2/token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Authorization": `Basic ${basicAuth}`
                },
                body: new URLSearchParams({
                    code,
                    grant_type: "authorization_code",
                    redirect_uri: REDIRECT_URI,
                    code_verifier: "challenge" // In a real app this should be dynamic PKCE
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("Twitter token error:", tokens);
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            // Save tokens
            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    twitterConnected: true,
                    twitterAccessToken: tokens.access_token,
                    twitterRefreshToken: tokens.refresh_token,
                },
            });

            return NextResponse.redirect(new URL("/dashboard/integrations?success=twitter", req.url));
        } catch (error) {
            console.error("Twitter OAuth error:", error);
            const message = error instanceof Error ? error.message : "Internal Server Error";
            return NextResponse.json({ error: message }, { status: 500 });
        }
    }

    if (!TWITTER_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    // Twitter requires PKCE. For simplicity in this demo we use a static challenge but in prod use a proper generator
    const authUrl = new URL("https://twitter.com/i/oauth2/authorize");
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("client_id", TWITTER_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("scope", "tweet.read users.read offline.access");
    authUrl.searchParams.set("state", "state");
    authUrl.searchParams.set("code_challenge", "challenge");
    authUrl.searchParams.set("code_challenge_method", "plain");

    return NextResponse.redirect(authUrl.toString());
}

