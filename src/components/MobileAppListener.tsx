"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

export function MobileAppListener() {
    const router = useRouter();

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const setupListener = async () => {
            await CapacitorApp.addListener('appUrlOpen', async (data) => {
                const url = new URL(data.url);
                
                // Example deep link: app.blackbeark.twinly://auth?token=123
                if (url.hostname === 'auth' || url.pathname === '/auth') {
                    const token = url.searchParams.get('token');
                    if (token) {
                        try {
                            const res = await fetch('/api/auth/mobile-exchange', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ token })
                            });
                            
                            if (res.ok) {
                                router.push('/dashboard');
                                router.refresh();
                            }
                        } catch (e) {
                            console.error('Deep link exchange failed', e);
                        }
                    }
                }
            });
        };

        setupListener();

        return () => {
            CapacitorApp.removeAllListeners();
        };
    }, [router]);

    return null;
}
