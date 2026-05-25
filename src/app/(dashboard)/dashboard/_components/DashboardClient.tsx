"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { DashboardHeader } from "./DashboardHeader";
import { StatsCards } from "./StatsCards";
import { QuickAccess } from "./QuickAccess";
import { ActivationStatus } from "./ActivationStatus";
import { ProfileSidebar } from "./ProfileSidebar";
import { AICommandCenter } from "./AICommandCenter";
import confetti from "canvas-confetti";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, Gift } from "lucide-react";

interface DashboardClientProps {
    stats: {
        knowledgeCount: number;
        appointmentCount: number;
        linksCount: number;
    };
    session: any;
    profile: any;
}

export function DashboardClient({ stats, session, profile }: DashboardClientProps) {
    const { t, language } = useLanguage();
    const [showGiftModal, setShowGiftModal] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("gift") === "14days") {
                setShowGiftModal(true);
                
                // Burst premium confetti!
                const duration = 4 * 1000;
                const animationEnd = Date.now() + duration;
                const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

                const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

                const interval: any = setInterval(function() {
                    const timeLeft = animationEnd - Date.now();

                    if (timeLeft <= 0) {
                        return clearInterval(interval);
                    }

                    const particleCount = 50 * (timeLeft / duration);
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
                }, 250);

                // Clean up query param from URL
                const newUrl = window.location.pathname;
                window.history.replaceState({}, document.title, newUrl);
            }
        }
    }, []);

    return (
        <div className="min-h-screen bg-zinc-50/50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans pb-12">

            {/* Background Effects Removed */}

            <div className="relative z-10 max-w-[1400px] mx-auto px-4 md:px-8 pt-12 space-y-10">

                <DashboardHeader session={session} />

                <AICommandCenter />

                <StatsCards stats={stats} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* --- LEFT COLUMN (8) --- */}
                    <div className="lg:col-span-8 space-y-8">
                        <QuickAccess />
                        <ActivationStatus knowledgeCount={stats.knowledgeCount} />
                    </div>

                    {/* --- RIGHT COLUMN (4) --- */}
                    <div className="lg:col-span-4">
                        <ProfileSidebar session={session} profile={profile} />
                    </div>

                </div>
            </div>

            {/* Premium 14-Day Free Gift Modal */}
            <Dialog open={showGiftModal} onOpenChange={setShowGiftModal}>
                <DialogContent className="max-w-md rounded-[2.5rem] p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl overflow-hidden relative">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                    
                    <DialogHeader className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center border border-violet-200 dark:border-violet-800 text-violet-600 dark:text-violet-400 relative">
                            <Gift className="w-8 h-8 animate-bounce" />
                            <Sparkles className="w-4 h-4 text-emerald-500 absolute -top-1 -right-1 animate-pulse" />
                        </div>
                        <DialogTitle className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400">
                            {language === "tr" ? "14 Günlük Hediye Kazandın!" : "14-Day Gift Unlocked!"}
                        </DialogTitle>
                        <DialogDescription className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed max-w-sm">
                            {language === "tr" 
                              ? "Twinly Premium Pro özelliklerini 14 gün boyunca tamamen ücretsiz ve sınırsız deneyimleyebilirsin. Hayalindeki dijital ikizi oluşturmaya hemen başla!"
                              : "You can now experience Twinly Premium Pro features completely free and unlimited for 14 days. Start creating your dream digital twin right now!"}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-8 flex justify-center w-full">
                        <Button 
                            onClick={() => setShowGiftModal(false)}
                            className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold transition-all shadow-lg shadow-violet-500/20"
                        >
                            {language === "tr" ? "Harika, Başlayalım!" : "Awesome, Let's Start!"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
