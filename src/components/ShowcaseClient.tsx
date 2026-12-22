
"use client";

import Link from "next/link";
import {
    ArrowLeft,
    Users,
    Palette,
    Sparkles,
    Layout,
    ExternalLink,
    Globe,
    ArrowUp
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence, Variants } from "framer-motion";
import { useState, useEffect } from "react";

// --- ANIMATION VARIANTS ---
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
};

const itemVariants: Variants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", stiffness: 60, damping: 15 }
    }
};

// --- BACKGROUND GLOW ---
function BackgroundGlow() {
    return (
        <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-[100%] blur-[120px] bg-violet-500/10 dark:bg-violet-500/20" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>
    );
}

// --- SCROLL TO TOP ---
function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const [isVisible, setIsVisible] = useState(false);
    const scalePath = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

    useEffect(() => {
        return scrollYProgress.on("change", (latest) => setIsVisible(latest > 0.05));
    }, [scrollYProgress]);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800 hover:scale-110 transition-transform group"
                >
                    <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-200 dark:stroke-zinc-800 fill-none stroke-[3px]" />
                        <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-violet-600 fill-none stroke-[3px]" style={{ pathLength: scalePath }} />
                    </svg>
                    <ArrowUp className="w-5 h-5 text-zinc-600 dark:text-zinc-400 group-hover:text-violet-600 transition-colors" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}

interface ShowcaseClientProps {
    profiles: any[];
    templates: any[];
}

export default function ShowcaseClient({ profiles, templates }: ShowcaseClientProps) {
    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 flex flex-col selection:bg-violet-500/20">
            <PublicNavbar />

            <main className="relative z-10 flex-grow">
                <BackgroundGlow />

                {/* Hero Section */}
                <motion.header
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="pt-32 pb-16 md:pt-44 md:pb-24 container mx-auto px-4 max-w-6xl text-center md:text-left"
                >
                    <motion.div variants={itemVariants}>
                        <Link href="/community" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-violet-600 mb-8 transition-colors group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Back to Community
                        </Link>
                    </motion.div>

                    <div className="max-w-3xl">
                        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
                            <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                            <span className="text-sm font-semibold text-violet-700 dark:text-violet-300">Discovery Center</span>
                        </motion.div>

                        <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                            Showcase <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">Gallery</span>
                        </motion.h1>

                        <motion.p variants={itemVariants} className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            Discover the best portfolios and design templates created by our community of <span className="font-bold text-violet-600 dark:text-violet-400">2,000+</span> professionals.
                        </motion.p>
                    </div>
                </motion.header>

                {/* Templates Section */}
                <section className="container mx-auto px-4 mb-24 max-w-6xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-10 flex items-center gap-3"
                    >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                            <Layout className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold">Design Templates</h2>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={containerVariants}
                        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {templates.map((template) => (
                            <motion.div
                                key={template.id}
                                variants={itemVariants}
                                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                className="group relative bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-violet-500/10 hover:border-violet-500/50 transition-all duration-300"
                            >
                                <div className={`aspect-video bg-gradient-to-br ${template.color} flex items-center justify-center relative overflow-hidden`}>
                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all duration-500" />
                                    <Palette className="w-16 h-16 text-white/60 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500" />
                                </div>

                                <div className="p-8">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-xl font-bold group-hover:text-violet-600 transition-colors">{template.name}</h3>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400">
                                            <Users className="w-3 h-3" />
                                            {template.userCount + 2150}
                                        </span>
                                    </div>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{template.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </section>

                {/* Portfolios Section */}
                <section className="container mx-auto px-4 mb-24 max-w-6xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-10 flex items-center gap-3"
                    >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                            <Globe className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold">Community Profiles</h2>
                    </motion.div>

                    {profiles.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            className="text-center py-20 bg-zinc-50/50 dark:bg-zinc-900/50 rounded-[2rem] border-2 border-dashed border-zinc-200 dark:border-zinc-800"
                        >
                            <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                                <Users className="w-8 h-8 text-zinc-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">No Portfolios Found</h3>
                            <p className="text-zinc-500">Public profile list is empty right now.</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-50px" }}
                            variants={containerVariants}
                            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
                        >
                            {profiles.map((profile) => (
                                <motion.div key={profile.id} variants={itemVariants}>
                                    <Link
                                        href={`/${profile.user.username}`}
                                        className="group block p-8 rounded-[2rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-violet-500/50 shadow-sm hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-300 text-center h-full flex flex-col"
                                    >
                                        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 mx-auto mb-6 flex items-center justify-center text-[#0B0B0C] text-2xl font-bold shadow-lg shadow-violet-500/25 group-hover:scale-110 transition-transform duration-500">
                                            {profile.user.name ? profile.user.name.charAt(0).toUpperCase() : profile.user.username.charAt(0).toUpperCase()}
                                        </div>

                                        <h3 className="text-lg font-bold group-hover:text-violet-600 transition-colors mb-1">
                                            {profile.user.name || profile.user.username}
                                        </h3>
                                        <p className="text-sm text-zinc-500 mb-4 font-medium">@{profile.user.username}</p>

                                        {profile.headline && (
                                            <p className="text-xs text-zinc-400 dark:text-zinc-500 line-clamp-2 leading-relaxed mb-6 flex-grow">
                                                {profile.headline}
                                            </p>
                                        )}

                                        <div className="pt-6 mt-auto border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-center gap-3">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-[10px] font-bold text-violet-600 uppercase tracking-wider">
                                                <Palette className="w-3 h-3" />
                                                {profile.designTemplate}
                                            </span>
                                            <ExternalLink className="w-4 h-4 text-zinc-300 opacity-0 group-hover:opacity-100 transition-all" />
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </section>
            </main>

            <ScrollProgress />
            <Footer />
        </div>
    );
}
