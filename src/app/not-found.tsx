"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    ArrowLeft,
    Command,
    Search,
    Home,
    MessageSquare,
    Activity,
    Ghost, ArrowRight
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, Variants } from "framer-motion";

// --- ANIMATION VARIANTS ---
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
};

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", stiffness: 100, damping: 20 }
    }
};

// --- PARTICLES EFFECT ---
function FloatingParticles() {
    const [particles, setParticles] = useState<Array<{ x: number, y: number, duration: number, delay: number }>>([]);

    useEffect(() => {
        const newParticles = [...Array(15)].map(() => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
            duration: Math.random() * 20 + 10,
            delay: Math.random() * 5
        }));
        setParticles(newParticles);
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {particles.map((p, i) => (
                <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-violet-500/30 rounded-full"
                    initial={{ x: `${p.x}vw`, y: `${p.y}vh`, opacity: 0 }}
                    animate={{
                        y: [`${p.y}vh`, `${p.y - 20}vh`],
                        opacity: [0, 0.5, 0]
                    } as any}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: "linear"
                    }}
                />
            ))}
        </div>
    );
}

// --- BACKGROUND GLOW ---
function BackgroundGlow() {
    return (
        <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] bg-violet-500/5 dark:bg-violet-500/10" />
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
        </div>
    );
}

export default function NotFound() {
    return (
        <LanguageProvider>
            <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans flex flex-col selection:bg-violet-500/30">
                <PublicNavbar />
                <BackgroundGlow />

                <main className="flex-grow relative flex flex-col items-center justify-center px-4 pt-32 md:pt-40 pb-16 text-center overflow-hidden">
                    <FloatingParticles />

                    <NotFoundContent />
                </main>

                <Footer />
            </div>
        </LanguageProvider>
    );
}

function NotFoundContent() {
    const { t } = useLanguage();
    const [path, setPath] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const [isAvailable, setIsAvailable] = useState(false);
    const [claimedUsername, setClaimedUsername] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const currentPath = window.location.pathname.substring(1);
            setPath(currentPath);

            if (currentPath && !currentPath.includes("/") && currentPath.length >= 3) {
                checkUser(currentPath);
            }
        }
    }, []);

    async function checkUser(username: string) {
        setIsChecking(true);
        try {
            const { checkUsernameAvailability } = await import("@/actions/username");
            const result = await checkUsernameAvailability(username);

            if (result.available) {
                setIsAvailable(true);
                setClaimedUsername(username);
            }
        } catch (e) {
            console.error("Failed to check username availability", e);
        } finally {
            setIsChecking(false);
        }
    }

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="relative z-10 max-w-2xl w-full"
        >
            <motion.div variants={itemVariants} className="relative">
                <h1 className="text-[120px] md:text-[180px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-200 to-transparent dark:from-zinc-800 dark:to-transparent select-none">
                    404
                </h1>
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5, type: "spring" }}
                        className="px-6 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-md"
                    >
                        <span className="text-sm font-bold text-violet-600 dark:text-violet-400 uppercase tracking-widest flex items-center gap-2">
                            <Ghost className="w-4 h-4" /> {t('public.notfound.pageNotFound')}
                        </span>
                    </motion.div>
                </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-6 mt-[-30px]">
                {isAvailable ? (
                    <div className="bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-violet-500/30 rounded-[2.5rem] p-7 backdrop-blur-xl shadow-xl dark:shadow-[0_0_50px_-10px_rgba(139,92,246,0.15)] max-w-sm mx-auto transform transition-all hover:scale-105">
                        <div className="mb-4 flex justify-center">
                            <div className="bg-emerald-500/10 p-3 rounded-full border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.3)] dark:shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                                <Activity className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400">
                            {t('public.notfound.userNotFound')}
                        </h2>
                        <p className="text-zinc-600 dark:text-zinc-400 mt-2 mb-6 text-sm">
                            {t('public.notfound.luckyUsername', { claimedUsername })}
                            <br />
                            {t('public.notfound.claimNow')}
                        </p>

                        <Link
                            href={`/signup?username=${claimedUsername}`}
                            className="group relative w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-[#0B0B0C] font-bold py-3.5 px-6 rounded-full transition-all shadow-lg hover:shadow-violet-500/25 overflow-hidden"
                        >
                            <span className="relative z-10 text-sm">{t('public.notfound.signupAs', { claimedUsername })}</span>
                            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        </Link>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl md:text-3xl font-bold">{t('public.notfound.lostVoid')}</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                            {t('public.notfound.pageNotExist')}
                        </p>

                        <div className="max-w-md mx-auto relative group mt-8">
                            <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition-opacity" />
                            <div className="relative flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-2 shadow-xl">
                                <Search className="w-5 h-5 text-zinc-400 ml-3" />
                                <input
                                    type="text"
                                    placeholder={t('public.notfound.searchPlaceholder')}
                                    className="w-full bg-transparent border-none focus:ring-0 text-sm px-3 py-2"
                                />
                                <div className="hidden md:flex items-center gap-1 pr-3">
                                    <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-1.5 font-mono text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                                        <Command className="w-3 h-3" />K
                                    </kbd>
                                </div>
                            </div>
                        </div>

                        <motion.div variants={itemVariants} className="mt-12 flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black font-bold hover:scale-105 transition-transform shadow-lg shadow-zinc-500/20"
                            >
                                <Home className="w-4 h-4" />
                                {t('public.notfound.backHome')}
                            </Link>

                            <Link
                                href="/status"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                            >
                                <Activity className="w-4 h-4" />
                                {t('public.notfound.systemStatus')}
                            </Link>

                            <Link
                                href="/support"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 font-bold hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                            >
                                <MessageSquare className="w-4 h-4" />
                                {t('public.notfound.support')}
                            </Link>
                        </motion.div>
                    </>
                )}
            </motion.div>

            <motion.div variants={itemVariants} className="mt-16 text-xs font-mono text-zinc-400">
                <RayIdDisplay t={t} />
            </motion.div>
        </motion.div>
    );
}

function RayIdDisplay({ t }: { t: any }) {
    const [rayId, setRayId] = useState("");
    useEffect(() => {
        setRayId(Math.random().toString(36).substring(7).toUpperCase());
    }, []);

    if (!rayId) return null;
    return <>{t('public.notfound.errorCode', { rayId })}</>;
}
