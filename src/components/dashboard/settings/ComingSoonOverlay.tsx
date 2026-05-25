"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { Sparkles, Clock } from "lucide-react";

interface ComingSoonOverlayProps {
    title?: string;
    description?: string;
    showIcon?: boolean;
}

export function ComingSoonOverlay({ 
    title, 
    description, 
    showIcon = true 
}: ComingSoonOverlayProps) {
    const { t } = useLanguage();

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-[100] flex items-center justify-center rounded-[2rem] overflow-hidden"
        >
            {/* Glossy Backdrop */}
            <div className="absolute inset-0 bg-white/40 dark:bg-black/60 backdrop-blur-[8px] z-0" />
            
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 opacity-20 dark:opacity-30 z-0">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 animate-pulse" />
            </div>

            <motion.div 
                initial={{ scale: 0.9, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", damping: 20 }}
                className="relative z-10 flex flex-col items-center text-center p-8 max-w-sm"
            >
                {showIcon && (
                    <div className="mb-6 relative">
                        <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
                        <div className="relative p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
                            <Clock className="w-8 h-8 text-indigo-500" />
                        </div>
                        <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute -top-1 -right-1"
                        >
                            <Sparkles className="w-4 h-4 text-amber-400" />
                        </motion.div>
                    </div>
                )}

                <h3 className="text-2xl font-bold text-gray-900 dark:text-zinc-100 tracking-tight">
                    {title || t("nav.comingSoon") || "Coming Soon"}
                </h3>
                
                <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400 font-medium">
                    {description || "Sizin için harika bir şey hazırlıyoruz. Çok yakında burada olacak."}
                </p>

                <div className="mt-8 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                        Geliştirme Aşamasında
                    </span>
                </div>
            </motion.div>
        </motion.div>
    );
}
