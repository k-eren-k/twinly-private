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
    const deepLinkUrl = `app.twinly.me://auth?token=${encodeURIComponent(sessionCookie.value)}`;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] text-white p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h1 className="text-2xl font-bold mb-2">Giriş Başarılı!</h1>
            <p className="text-zinc-400 mb-8">Twinly uygulamasına yönlendiriliyorsunuz...</p>
            
            <a 
                href={deepLinkUrl}
                className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-zinc-200 transition"
            >
                Uygulamaya Dön
            </a>

            <script dangerouslySetInnerHTML={{
                __html: `
                    setTimeout(() => {
                        window.location.href = "${deepLinkUrl}";
                    }, 1000);
                `
            }} />
        </div>
    );
}
