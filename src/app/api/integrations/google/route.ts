import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/google";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (code || error) {

        if (error) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=google_denied", req.url));
        }

        try {
            const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    code: code!,
                    client_id: GOOGLE_CLIENT_ID!,
                    client_secret: GOOGLE_CLIENT_SECRET!,
                    redirect_uri: REDIRECT_URI,
                    grant_type: "authorization_code",
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("Google token error full response:", JSON.stringify(tokens, null, 2));
                console.error("Google Config Check:", {
                    hasClientId: !!GOOGLE_CLIENT_ID,
                    hasClientSecret: !!GOOGLE_CLIENT_SECRET,
                    redirectUri: REDIRECT_URI
                });
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    googleCalendarConnected: true,
                    googleCalendarToken: tokens.access_token,
                    googleCalendarRefresh: tokens.refresh_token,
                },
            });

            // Revalidate paths to update UI status across the dashboard
            revalidatePath("/dashboard/integrations");
            revalidatePath("/dashboard/appointments");
            revalidatePath("/dashboard/availability");

            return NextResponse.redirect(new URL("/dashboard/integrations?success=google", req.url));
        } catch (error) {
            console.error("Google OAuth error:", error);
            return NextResponse.redirect(new URL("/dashboard/integrations?error=google_error", req.url));
        }
    }

    if (!GOOGLE_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", GOOGLE_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/userinfo.profile");
    authUrl.searchParams.set("access_type", "offline"); // Crucial for refresh token
    authUrl.searchParams.set("prompt", "consent"); // Force consent to get refresh token

    return NextResponse.redirect(authUrl.toString());
}

