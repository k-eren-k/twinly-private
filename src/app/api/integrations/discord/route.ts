import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/discord";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // Handle callback
    if (code || error) {

        if (error) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=discord_denied", req.url));
        }

        if (!code) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=no_code", req.url));
        }

        try {
            // Exchange code for tokens
            const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    client_id: DISCORD_CLIENT_ID!,
                    client_secret: DISCORD_CLIENT_SECRET!,
                    code,
                    grant_type: "authorization_code",
                    redirect_uri: REDIRECT_URI,
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("Discord token error:", tokens);
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            // Fetch Discord User
            const userResponse = await fetch("https://discord.com/api/users/@me", {
                headers: {
                    Authorization: `Bearer ${tokens.access_token}`,
                },
            });
            const discordUser = await userResponse.json();

            // Save tokens to database
            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    discordConnected: true,
                    discordAccessToken: tokens.access_token,
                    discordRefreshToken: tokens.refresh_token,
                    discordUserId: discordUser.id,
                    discordUsername: discordUser.username
                },
            });

            return NextResponse.redirect(new URL("/dashboard/integrations?success=discord", req.url));
        } catch (error) {
            console.error("Discord OAuth error:", error);
            return NextResponse.redirect(new URL("/dashboard/integrations?error=discord_error", req.url));
        }
    }

    if (!DISCORD_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    const authUrl = new URL("https://discord.com/api/oauth2/authorize");
    authUrl.searchParams.set("client_id", DISCORD_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "identify email");

    return NextResponse.redirect(authUrl.toString());
}

