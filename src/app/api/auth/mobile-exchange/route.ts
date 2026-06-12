import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { token } = await req.json();

        if (!token) {
            return NextResponse.json({ success: false, error: "No token provided" }, { status: 400 });
        }

        const cookieStore = await cookies();
        
        // Determine the secure or normal cookie name based on environment
        const isProd = process.env.NODE_ENV === "production";
        const cookieName = isProd ? "__Secure-authjs.session-token" : "authjs.session-token";

        // Set the cookie for the WebView
        cookieStore.set({
            name: cookieName,
            value: token,
            httpOnly: true,
            secure: isProd,
            sameSite: "lax",
            path: "/",
            // Assuming default 30 days expiration
            maxAge: 30 * 24 * 60 * 60,
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Mobile exchange error:", error);
        return NextResponse.json({ success: false, error: "Exchange failed" }, { status: 500 });
    }
}
