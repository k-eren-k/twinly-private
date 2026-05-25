import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
const REDIRECT_URI = BASE_URL + "/api/integrations/linkedin?action=callback";

export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const action = searchParams.get("action");

    if (action === "callback") {
        const code = searchParams.get("code");
        const error = searchParams.get("error");

        if (error) {
            return NextResponse.redirect(new URL("/dashboard/integrations?error=linkedin_denied", req.url));
        }

        try {
            const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    grant_type: "authorization_code",
                    code: code!,
                    redirect_uri: REDIRECT_URI,
                    client_id: LINKEDIN_CLIENT_ID!,
                    client_secret: LINKEDIN_CLIENT_SECRET!,
                }),
            });

            const tokens = await tokenResponse.json();

            if (tokens.error) {
                console.error("LinkedIn token error:", tokens);
                return NextResponse.redirect(new URL("/dashboard/integrations?error=token_error", req.url));
            }

            await prisma.profile.update({
                where: { userId: session.user.id },
                data: {
                    linkedinConnected: true,
                    linkedinAccessToken: tokens.access_token,
                    linkedinRefreshToken: tokens.refresh_token, // LinkedIn often doesn't give refresh tokens in standard flow but check scopes
                },
            });

            return NextResponse.redirect(new URL("/dashboard/integrations?success=linkedin", req.url));
        } catch (error) {
            console.error("LinkedIn OAuth error:", error);
            return NextResponse.redirect(new URL("/dashboard/integrations?error=linkedin_error", req.url));
        }
    }

    if (!LINKEDIN_CLIENT_ID) {
        return NextResponse.redirect(new URL("/dashboard/integrations?error=not_configured", req.url));
    }

    const authUrl = new URL("https://www.linkedin.com/oauth/v2/authorization");
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("client_id", LINKEDIN_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("scope", "openid profile email");
    authUrl.searchParams.set("state", "foobar");

    return NextResponse.redirect(authUrl.toString());
}

