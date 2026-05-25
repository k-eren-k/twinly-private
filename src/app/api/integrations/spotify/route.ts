import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/spotify";

// GET /api/integrations/spotify - Start OAuth flow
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
            return NextResponse.redirect(new URL("/dashboard/integrations?error=spotify_denied", req.url));
        }

        if (!code) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=no_code", req.url));
        }

        try {
            // Exchange code for tokens
            const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Authorization: `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64")}`,
                },
                body: new URLSearchParams({
                    grant_type: "authorization_code",
                    code,
                    redirect_uri: REDIRECT_URI,
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("Spotify token error:", tokens);
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            // Save tokens to database
            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    spotifyConnected: true,
                    spotifyAccessToken: tokens.access_token,
                    spotifyRefreshToken: tokens.refresh_token,
                    spotifyTokenExpiry: new Date(Date.now() + tokens.expires_in * 1000),
                },
            });

            return NextResponse.redirect(new URL("/dashboard/integrations?success=spotify", req.url));
        } catch (error) {
            console.error("Spotify OAuth error:", error);
            return NextResponse.redirect(new URL("/dashboard/integrations?error=spotify_error", req.url));
        }
    }

    // Start OAuth flow
    if (!SPOTIFY_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    const scopes = [
        "user-read-currently-playing",
        "user-read-playback-state",
        "user-top-read",
        "user-read-recently-played",
    ].join(" ");

    const authUrl = new URL("https://accounts.spotify.com/authorize");
    authUrl.searchParams.set("client_id", SPOTIFY_CLIENT_ID);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("scope", scopes);
    authUrl.searchParams.set("show_dialog", "true");

    return NextResponse.redirect(authUrl.toString());
}

