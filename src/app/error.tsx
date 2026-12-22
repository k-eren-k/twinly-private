"use client";

import { useEffect, useState } from "react";
import {
    AlertTriangle,
    RefreshCcw,
    Home,
    Copy,
    Check,
    Terminal,
    ShieldAlert
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useLanguage, LanguageProvider } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, Variants } from "framer-motion";

// --- ANIMATION VARIANTS ---
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.1 }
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

// --- BACKGROUND GLOW (RED THEME) ---
function ErrorBackground() {
    return (
        <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] bg-red-500/10 dark:bg-red-500/10" />
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
        </div>
    );
}

function ErrorContent({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const { t } = useLanguage();
    const [copied, setCopied] = useState(false);

    const copyErrorToClipboard = () => {
        const text = `Error: ${error.message}\nDigest: ${error.digest || 'N/A'}`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans flex flex-col selection:bg-red-500/30">
            <PublicNavbar />
            <ErrorBackground />

            {/* Navbar'ın altında kalmaması için üst boşluk */}
            <main className="flex-grow flex flex-col items-center justify-center p-4 pt-32 md:pt-40 pb-16 text-center relative z-10">

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="max-w-xl w-full"
                >
                    {/* Icon & Heading */}
                    <motion.div variants={itemVariants} className="mb-8">
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            <div className="absolute inset-0 bg-red-500/20 rounded-3xl blur-xl animate-pulse" />
                            <div className="relative w-full h-full bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-red-500/20">
                                <ShieldAlert className="w-10 h-10 text-white" />
                            </div>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
                            {t("public.error.title")} <span className="text-red-600 dark:text-red-500">{t("public.error.titleHighlight")}</span>
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 text-lg">
                            {t("public.error.subtitle")}
                        </p>
                    </motion.div>

                    {/* Error Terminal Box */}
                    <motion.div variants={itemVariants} className="mb-10 text-left">
                        <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 shadow-sm">
                            {/* Terminal Header */}
                            <div className="flex items-center justify-between px-4 py-3 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                                <div className="flex items-center gap-2">
                                    <div className="flex gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                                    </div>
                                    <span className="ml-2 text-xs font-mono font-medium text-zinc-400 flex items-center gap-1">
                                        <Terminal className="w-3 h-3" /> error_log.txt
                                    </span>
                                </div>
                                <button
                                    onClick={copyErrorToClipboard}
                                    className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-1.5 transition-colors"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copied ? t("public.error.copied") : t("public.error.copyLog")}
                                </button>
                            </div>

                            {/* Error Content */}
                            <div className="p-5 font-mono text-sm overflow-x-auto">
                                <p className="text-red-600 dark:text-red-400 font-bold mb-2">
                                    Error: {error.message || "Unknown Application Error"}
                                </p>
                                {error.digest && (
                                    <p className="text-zinc-400 text-xs">
                                        Digest: {error.digest}
                                    </p>
                                )}
                                <p className="text-zinc-400 text-xs mt-2 opacity-50">
                                    at Application.Process (runtime.js:404:21)
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Actions */}
                    <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button
                            onClick={reset}
                            className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/20 active:scale-95 transition-all"
                        >
                            <RefreshCcw className="w-4 h-4 mr-2" />
                            {t("public.error.tryAgain")}
                        </Button>

                        <Button
                            onClick={() => window.location.href = '/'}
                            variant="outline"
                            className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent active:scale-95 transition-all"
                        >
                            <Home className="w-4 h-4 mr-2" />
                            {t("public.error.returnHome")}
                        </Button>
                    </motion.div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <LanguageProvider>
            <ErrorContent error={error} reset={reset} />
        </LanguageProvider>
    );
}

