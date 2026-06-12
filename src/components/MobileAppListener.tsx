"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function MobileAppListener() {
    const router = useRouter();
    const isListenerAdded = useRef(false);

    useEffect(() => {
        let AppPlugin: any;

        const setupListener = async () => {
            try {
                const { Capacitor } = await import("@capacitor/core");
                if (!Capacitor.isNativePlatform()) return;

                const { App: CapacitorApp } = await import("@capacitor/app");
                AppPlugin = CapacitorApp;

                if (!isListenerAdded.current) {
                    await CapacitorApp.addListener('appUrlOpen', async (data: any) => {
                        const url = new URL(data.url);
                        
                        // Example deep link: app.twinly.me://auth?token=123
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
                    isListenerAdded.current = true;
                }
            } catch (err) {
                console.error("Failed to load capacitor plugins", err);
            }
        };

        setupListener();

        return () => {
            if (AppPlugin) {
                AppPlugin.removeAllListeners();
                isListenerAdded.current = false;
            }
        };
    }, [router]);

    return null;
}
