"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface PageStatus {
    path: string;
    isEnabled: boolean;
    message: string | null;
}

export function PageStatusGuard({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [status, setStatus] = useState<PageStatus | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                // We only check for the current path
                const response = await fetch("/api/admin/control");
                if (response.ok) {
                    const statuses: PageStatus[] = await response.json();
                    // Match current path (exact or prefix if needed)
                    // For now, exact match for top-level pages
                    const currentStatus = statuses.find(s => s.path === pathname) || { path: pathname, isEnabled: true, message: null };
                    setStatus(currentStatus);
                }
            } catch (error) {
                console.error("Critical: Page Guard Error:", error);
            } finally {
                setLoading(false);
            }
        };

        checkStatus();
    }, [pathname]);

    if (loading || pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) return children; // Transparent during load or for admin paths

    if (status && !status.isEnabled) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full" />
                    <div className="relative w-24 h-24 rounded-3xl bg-zinc-900 border border-amber-500/30 flex items-center justify-center shadow-2xl">
                        <AlertTriangle className="w-12 h-12 text-amber-500" />
                    </div>
                </div>

                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter mb-4 uppercase italic">
                    Bakım Modu
                </h1>

                <div className="max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 backdrop-blur-xl mb-8">
                    <p className="text-zinc-400 leading-relaxed">
                        {status.message || "Bu sayfa şu anda bakım çalışmaları nedeniyle geçici olarak kapalıdır. Lütfen daha sonra tekrar deneyiniz."}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild variant="outline" className="rounded-full border-zinc-800 bg-zinc-900 transition-all hover:bg-zinc-800">
                        <Link href="/">
                            <Home className="w-4 h-4 mr-2" /> Ana Sayfaya Dön
                        </Link>
                    </Button>
                    <Button
                        onClick={() => window.location.reload()}
                        className="rounded-full bg-amber-500 hover:bg-amber-600 text-black font-bold px-8"
                    >
                        <RefreshCw className="w-4 h-4 mr-2" /> Sayfayı Yenile
                    </Button>
                </div>

                <div className="mt-12 text-[10px] uppercase font-bold text-zinc-600 tracking-[0.2em] animate-pulse">
                    Twinly Systems Integrity Control
                </div>
            </div>
        );
    }

    return <>{children}</>;
}

