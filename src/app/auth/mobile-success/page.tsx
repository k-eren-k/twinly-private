import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function MobileSuccessPage() {
    const session = await auth();
    const cookieStore = await cookies();
    
    // Get NextAuth session cookie
    const sessionCookie = cookieStore.get("authjs.session-token") || cookieStore.get("__Secure-authjs.session-token");

    if (!session || !sessionCookie) {
        redirect("/auth/login");
    }

    // Pass the raw cookie value securely via deep link
    // The Capacitor app will catch this link, extract the token, and send it to the exchange API
    const token = encodeURIComponent(sessionCookie.value);
    
    // Fallback standard deep link
    const deepLinkUrl = `twinly://auth?token=${token}`;
    
    // Android Intent URI forces Chrome to open the app (bypasses some click restrictions)
    const intentUrl = `intent://auth?token=${token}#Intent;scheme=twinly;package=app.blackbeark.twinly;end`;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background text-white p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h1 className="text-2xl font-bold mb-2">Giriş Başarılı!</h1>
            <p className="text-zinc-400 mb-8">Twinly uygulamasına yönlendiriliyorsunuz...</p>
            
            <div className="flex flex-col gap-4">
                <a 
                    href={intentUrl}
                    className="px-6 py-3 bg-lime-400 text-[#0B0B0C] font-bold rounded-full hover:bg-lime-300 transition"
                >
                    Uygulamaya Dön
                </a>
                <a 
                    href={deepLinkUrl}
                    className="text-sm text-zinc-500 underline"
                >
                    Açılmazsa buraya tıkla
                </a>
            </div>

            <script dangerouslySetInnerHTML={{
                __html: `
                    // Try to redirect immediately using standard custom protocol
                    window.location.replace("${deepLinkUrl}");
                    
                    // Fallback to intent URL after a tiny delay if browser didn't handle scheme
                    setTimeout(() => {
                        window.location.replace("${intentUrl}");
                    }, 250);
                `
            }} />
        </div>
    );
}
