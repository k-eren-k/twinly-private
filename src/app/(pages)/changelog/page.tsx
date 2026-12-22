"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
    ArrowLeft, Sparkles, Wrench, Bug, AlertTriangle,
    Calendar, Search, Filter, Rss, ArrowRight, Check, Rocket
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { getChangelogs } from "@/app/actions/changelog";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";

// --- UTILS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

const typeConfig: Record<string, { icon: any; color: string; bg: string; border: string; labelKey: string; fallback: string }> = {
    feature: {
        icon: Sparkles,
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        labelKey: "public.changelog.types.feature",
        fallback: "New Feature"
    },
    improvement: {
        icon: Rocket,
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
        labelKey: "public.changelog.types.improvement",
        fallback: "Improvement"
    },
    bugfix: {
        icon: Bug,
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        labelKey: "public.changelog.types.bugfix",
        fallback: "Bug Fix"
    },
    breaking: {
        icon: AlertTriangle,
        color: "text-rose-600 dark:text-rose-400",
        bg: "bg-rose-500/10",
        border: "border-rose-500/20",
        labelKey: "public.changelog.types.breaking",
        fallback: "Breaking Change"
    }
};

// --- COMPONENTS ---

// 1. Modern Background
function ModernBackground() {
    return (
        <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-zinc-50/50 dark:bg-background transition-colors duration-500">
            <div
                className="absolute inset-0 opacity-[0.3] dark:opacity-[0.15]"
                style={{
                    backgroundImage: `linear-gradient(to right, #8882 1px, transparent 1px), linear-gradient(to bottom, #8882 1px, transparent 1px)`,
                    backgroundSize: '4rem 4rem',
                    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000, transparent)'
                }}
            />
            <div className="absolute top-[10%] left-[30%] w-[50rem] h-[50rem] rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 blur-[120px] animate-pulse" />
            <div className="absolute bottom-[10%] right-[10%] w-[40rem] h-[40rem] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-[100px]" />
        </div>
    );
}

// 2. Spotlight Card
function SpotlightCard({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    const divRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [opacity, setOpacity] = useState(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!divRef.current) return;
        const rect = divRef.current.getBoundingClientRect();
        setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    return (
        <div
            ref={divRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setOpacity(1)}
            onMouseLeave={() => setOpacity(0)}
            className={cn(
                "relative overflow-hidden rounded-[2rem] border transition-all duration-300 bg-white dark:bg-zinc-900",
                "border-zinc-200 dark:border-zinc-800",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-10"
                style={{
                    opacity,
                    background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(16, 185, 129, 0.1), transparent 40%)`,
                }}
            />
            <div className="relative z-0 h-full">{children}</div>
        </div>
    );
}

// 3. Scroll Progress
function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 z-50 origin-left"
            style={{ scaleX }}
        />
    );
}

export default function ChangelogPage() {
    const { t } = useLanguage();
    const [changelogs, setChangelogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const { scrollYProgress } = useScroll();

    // Hero Animations
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await getChangelogs(true);
            setChangelogs(data || []);
            setLoading(false);
        };
        fetchData();
    }, []);

    const filteredLogs = filter === "all"
        ? changelogs
        : changelogs.filter(log => log.type === filter);

    const filters = [
        { id: "all", label: t("public.changelog.filters.all") || "All Updates" },
        { id: "feature", label: t("public.changelog.filters.feature") || "Features" },
        { id: "improvement", label: t("public.changelog.filters.improvement") || "Improvements" },
        { id: "bugfix", label: t("public.changelog.filters.bugfix") || "Fixes" },
    ];

    const formatDate = (date: Date | null) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    };

    return (
        <LanguageProvider>
            <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-emerald-500/30">
                <ScrollProgress />
                <ModernBackground />
                <PublicNavbar />

                <main className="pt-32 pb-20 relative z-10">

                    {/* HERO HEADER */}
                    <motion.div
                        style={{ y: yHero, opacity: opacityHero }}
                        className="container mx-auto px-4 max-w-5xl mb-24"
                    >
                        <Link href="/">
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-flex items-center gap-2 mb-8 text-zinc-500 hover:text-emerald-600 transition-colors group cursor-pointer"
                            >
                                <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-colors">
                                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                                </div>
                                <span className="text-sm font-medium">{t("public.changelog.backToHome") || "Back to Home"}</span>
                            </motion.div>
                        </Link>

                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                            <div>
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 mb-6"
                                >
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                    </span>
                                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                                        {t("public.changelog.badge") || "Product Updates"}
                                    </span>
                                </motion.div>

                                <motion.h1
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-5xl md:text-7xl font-bold tracking-tight mb-4"
                                >
                                    {t("public.changelog.title") || "What's New"}
                                    <span className="text-emerald-500">.</span>
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-xl text-zinc-600 dark:text-zinc-400 max-w-lg"
                                >
                                    {t("public.changelog.subtitle") || "The latest features, improvements, and fixes."}
                                </motion.p>
                            </div>

                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <Button variant="outline" className="rounded-full gap-2 border-zinc-200 dark:border-zinc-800">
                                    <Rss className="w-4 h-4" />
                                    {t("public.changelog.subscribeRss") || "Subscribe to RSS"}
                                </Button>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* FLOATING FILTERS */}
                    <div className="sticky top-24 z-30 container mx-auto px-4 max-w-5xl mb-16">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="p-1.5 rounded-[1.5rem] bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200/50 dark:border-white/10 shadow-xl shadow-zinc-200/10 dark:shadow-black/20 inline-flex flex-wrap gap-1"
                        >
                            {filters.map(f => (
                                <button
                                    key={f.id}
                                    onClick={() => setFilter(f.id)}
                                    className={cn(
                                        "px-5 py-2.5 rounded-[1.2rem] text-sm font-bold transition-all duration-300",
                                        filter === f.id
                                            ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md transform scale-105"
                                            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    )}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </motion.div>
                    </div>

                    {/* TIMELINE */}
                    <div className="container mx-auto px-4 max-w-5xl">
                        {loading ? (
                            <div className="space-y-12">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex flex-col md:flex-row gap-8 animate-pulse">
                                        <div className="md:w-48 pt-2">
                                            <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="h-64 w-full bg-zinc-200 dark:bg-zinc-800 rounded-[2rem]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredLogs.length === 0 ? (
                            <div className="text-center py-32 bg-zinc-50 dark:bg-zinc-900/30 rounded-[3rem] border border-zinc-200 dark:border-zinc-800 border-dashed">
                                <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Filter className="w-10 h-10 text-zinc-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-2">{t("public.changelog.noUpdates") || "No updates found"}</h3>
                                <p className="text-zinc-500">{t("public.changelog.tryChangingFilters") || "Try changing your filters."}</p>
                            </div>
                        ) : (
                            <div className="space-y-16 relative">
                                {/* Vertical Timeline Line */}
                                <div className="hidden md:block absolute left-[190px] top-4 bottom-10 w-px bg-gradient-to-b from-zinc-200 via-zinc-200 to-transparent dark:from-zinc-800 dark:via-zinc-800 dark:to-transparent" />

                                <AnimatePresence mode="popLayout">
                                    {filteredLogs.map((entry, index) => {
                                        const config = typeConfig[entry.type] || typeConfig.feature;
                                        const Icon = config.icon;

                                        return (
                                            <motion.div
                                                key={entry.id}
                                                layout
                                                initial={{ opacity: 0, y: 40 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.5, delay: index * 0.05 }}
                                                className="flex flex-col md:flex-row gap-8 md:gap-16 relative group"
                                            >
                                                {/* Left Column: Date */}
                                                <div className="md:w-48 md:shrink-0 flex md:flex-col items-center md:items-end md:text-right gap-3 md:pt-2 md:sticky md:top-40 self-start z-10">
                                                    {/* Timeline Dot */}
                                                    <div className="hidden md:flex items-center justify-center w-4 h-4 rounded-full bg-white dark:bg-background border-[3px] border-zinc-200 dark:border-zinc-800 absolute right-[-38.5px] top-2 group-hover:border-emerald-500 group-hover:scale-125 transition-all duration-300 shadow-[0_0_0_4px_white] dark:shadow-[0_0_0_4px_#020202]" />

                                                    <span className="text-sm font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-mono">
                                                        {formatDate(entry.publishedAt)}
                                                    </span>

                                                    {/* Mobile Divider */}
                                                    <div className="md:hidden h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                                                </div>

                                                {/* Right Column: Content Card */}
                                                <div className="flex-1">
                                                    <SpotlightCard className="p-8 md:p-10 hover:shadow-2xl hover:shadow-emerald-500/10 transition-shadow">
                                                        <div className="flex flex-col gap-6">
                                                            {/* Header */}
                                                            <div className="flex items-center justify-between">
                                                                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${config.bg} ${config.border}`}>
                                                                    <Icon className={`w-4 h-4 ${config.color}`} />
                                                                    <span className={`text-xs font-bold uppercase tracking-wider ${config.color}`}>
                                                                        {t(config.labelKey) || config.fallback}
                                                                    </span>
                                                                </div>
                                                                {entry.version && (
                                                                    <span className="text-sm font-mono font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50 px-3 py-1 rounded-md">
                                                                        v{entry.version}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Title & Body */}
                                                            <div>
                                                                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-zinc-900 dark:text-white leading-tight">
                                                                    {entry.title}
                                                                </h2>
                                                                <div className="prose prose-lg dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-400 prose-p:leading-relaxed prose-headings:font-bold prose-headings:text-zinc-900 dark:prose-headings:text-white prose-a:text-emerald-600 dark:prose-a:text-emerald-400 prose-li:marker:text-emerald-500">
                                                                    {/* Render plain text or markdown */}
                                                                    <div className="whitespace-pre-wrap">{entry.content}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </SpotlightCard>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* NEWSLETTER CTA */}
                    <div className="container mx-auto px-4 max-w-3xl mt-32">
                        <SpotlightCard className="p-0 border-0 bg-transparent shadow-none hover:shadow-none">
                            <div className="relative rounded-[3rem] bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 p-12 md:p-16 text-center overflow-hidden">
                                {/* Decorative Blurs */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/30 rounded-full blur-[80px]" />
                                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/30 rounded-full blur-[80px]" />

                                <div className="relative z-10">
                                    <div className="w-16 h-16 rounded-2xl bg-white/10 dark:bg-zinc-900/10 backdrop-blur-md flex items-center justify-center mx-auto mb-6">
                                        <Rss className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-3xl font-bold mb-4">{t("public.changelog.newsletter.title") || "Don't miss an update"}</h3>
                                    <p className="text-lg opacity-80 mb-8 max-w-md mx-auto">
                                        {t("public.changelog.newsletter.subtitle") || "Get the latest features and improvements delivered straight to your inbox."}
                                    </p>

                                    <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={e => e.preventDefault()}>
                                        <input
                                            type="email"
                                            placeholder={t("public.changelog.newsletter.emailPlaceholder") || "Enter your email"}
                                            className="flex-1 px-6 py-4 rounded-full bg-white/10 dark:bg-zinc-900/10 border border-white/20 dark:border-zinc-900/20 placeholder:text-white/50 dark:placeholder:text-zinc-900/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 backdrop-blur-sm transition-all"
                                        />
                                        <Button className="rounded-full px-8 py-6 h-auto bg-white text-zinc-900 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800 font-bold text-lg">
                                            {t("public.changelog.newsletter.subscribe") || "Subscribe"}
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        </SpotlightCard>
                    </div>

                </main>
                <Footer />
            </div>
        </LanguageProvider>
    );
}
