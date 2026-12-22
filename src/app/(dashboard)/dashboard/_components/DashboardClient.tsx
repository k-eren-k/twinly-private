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
import { motion } from "framer-motion";

interface DashboardClientProps {
    stats: {
        knowledgeCount: number;
        appointmentCount: number;
        linksCount: number;
    };
    session: any;
    profile: any;
}

// Floating AI Agent Avatars for Dashboard
const dashboardAgents = [
    { 
        src: "/avatars/kız1.png", 
        name: "Assistant",
        size: "w-10 h-10 md:w-14 md:h-14", 
        pos: "top-12 left-8 md:left-16", 
        delay: 0, 
        duration: 4, 
    },
    { 
        src: "/avatars/erkek1.png", 
        name: "Analyst",
        size: "w-8 h-8 md:w-12 md:h-12", 
        pos: "top-32 right-12 md:right-20", 
        delay: 0.5, 
        duration: 5, 
    },
    { 
        src: "/avatars/kız2.png", 
        name: "Optimizer",
        size: "w-9 h-9 md:w-13 md:h-13", 
        pos: "top-48 left-1/4", 
        delay: 1, 
        duration: 4.5, 
    },
];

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
        <div className="min-h-screen bg-zinc-50/50 dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans pb-12 relative overflow-hidden">

            {/* Floating AI Agents Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
                {dashboardAgents.map((agent, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ 
                            opacity: [0, 0.6, 0.6, 0], 
                            scale: [0.7, 1, 1, 0.7],
                            y: [0, -8, 0] 
                        }}
                        transition={{ 
                            opacity: { duration: 1.5, delay: index * 0.2 },
                            scale: { duration: 1.5, delay: index * 0.2 },
                            y: { 
                                duration: agent.duration, 
                                repeat: Infinity, 
                                ease: "easeInOut", 
                                delay: agent.delay 
                            }
                        }}
                        className={`absolute ${agent.pos} ${agent.size} pointer-events-auto`}
                    >
                        <div className="relative w-full h-full rounded-full p-0.5 bg-gradient-to-tr from-white/80 via-white/50 to-white/30 dark:from-white/15 dark:via-white/8 dark:to-white/3 shadow-lg border border-white/20 dark:border-white/10">
                            <div className="relative w-full h-full rounded-full overflow-hidden">
                                <img
                                    src={agent.src}
                                    alt={agent.name}
                                    className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity"
                                    loading="lazy"
                                />
                            </div>
                            <span className="absolute bottom-0 right-0 flex h-2 w-2">
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Background Effects */}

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
                <DialogContent className="max-w-md rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl overflow-hidden relative" onClick={(e) => e.stopPropagation()}>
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
                            className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 text-[#0B0B0C] font-bold transition-all shadow-lg shadow-violet-500/20"
                        >
                            {language === "tr" ? "Harika, Başlayalım!" : "Awesome, Let's Start!"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
