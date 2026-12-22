"use client";

import Link from "next/link";
import {
    MessageSquare, Users, Lock, TrendingUp, Clock, ChevronRight,
    Sparkles, Search, Hash, MessageCircle, ArrowUpRight, Flame,
    CheckCircle2, Zap, Crown, Activity, ArrowRight, MoreHorizontal,
    Globe, Shield, Zap as ZapIcon, Heart
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { useEffect, useState, useMemo } from "react";
import { getForumCategories } from "@/app/actions/forum";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- Types ---
interface ForumCategory {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    isLocked: boolean;
    _count: { topics: number };
    topics: {
        id: string;
        title: string;
        slug: string;
        updatedAt: Date;
        isPinned?: boolean;
        isSolved?: boolean;
        viewCount?: number;
        author: { name: string | null; username: string };
        _count: { replies: number };
    }[];
}

// --- Components ---

function Avatar({ name, className }: { name: string; className?: string }) {
    const colors = [
        "bg-gradient-to-br from-red-500 to-rose-600",
        "bg-gradient-to-br from-lime-500 to-amber-600",
        "bg-gradient-to-br from-emerald-500 to-teal-600",
        "bg-gradient-to-br from-blue-500 to-indigo-600",
        "bg-gradient-to-br from-violet-500 to-purple-600",
        "bg-gradient-to-br from-fuchsia-500 to-pink-600"
    ];
    const colorIndex = name.length % colors.length;
    const initial = name.charAt(0).toUpperCase();

    return (
        <div className={cn(`flex items-center justify-center rounded-full text-white font-bold text-[10px] shadow-sm ${colors[colorIndex]}`, className)}>
            {initial}
        </div>
    );
}

function CategoryIcon({ category, className }: { category: ForumCategory; className?: string }) {
    const Icon = category.icon === "help" ? MessageCircle :
        category.icon === "announcement" ? Sparkles :
            category.icon === "showcase" ? Crown :
                category.icon === "bug" ? Zap : Hash;

    return <Icon className={cn("w-full h-full", className)} />;
}

// --- Background Pattern ---
function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

            {/* Animated Glows */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.2, 0.1]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-10%] left-[10%] w-[800px] h-[800px] rounded-full bg-indigo-500/10 blur-[120px]"
            />
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.05, 0.15, 0.05]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear", delay: 2 }}
                className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[100px]"
            />
        </div>
    );
}

// --- Main Content ---
function ForumContent() {
    const { t } = useLanguage();
    const [categories, setCategories] = useState<ForumCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 100);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        async function loadCategories() {
            try {
                const data = await getForumCategories();
                setCategories(data as ForumCategory[]);
            } catch (error) {
                console.error("Failed to load categories:", error);
            } finally {
                setLoading(false);
            }
        }
        loadCategories();
    }, []);

    const stats = useMemo(() => {
        const totalTopics = categories.reduce((acc, cat) => acc + cat._count.topics, 0);
        const totalReplies = categories.reduce((acc, cat) => acc + cat.topics.reduce((a, t) => a + t._count.replies, 0), 0);
        return { totalTopics, totalReplies, totalCategories: categories.length };
    }, [categories]);

    const recentTopics = useMemo(() => {
        const allTopics = categories.flatMap(cat =>
            cat.topics.map(topic => ({ ...topic, categoryName: cat.name, categorySlug: cat.slug, categoryColor: cat.color }))
        );
        return allTopics.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6);
    }, [categories]);

    const filteredCategories = useMemo(() => {
        if (!searchQuery) return categories;
        return categories.filter(cat =>
            cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cat.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [categories, searchQuery]);

    const formatDate = (date: Date) => {
        const now = new Date();
        const d = new Date(date);
        const diff = now.getTime() - d.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);

        if (minutes < 1) return t("forum.justNow") || "Just now";
        if (minutes < 60) return `${minutes} ${t("forum.minsAgo") || "m ago"}`;
        if (hours < 24) return `${hours} ${t("forum.hoursAgo") || "h ago"}`;
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    return (
        <div className="min-h-screen bg-[#fafafa] dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/30 font-sans transition-colors duration-500">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-32">

                {/* --- Hero Section --- */}
                <section className="container mx-auto px-4 mb-24 max-w-6xl">
                    <div className="relative">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center mb-16"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mb-8 shadow-sm">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                </span>
                                <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em]">
                                    {t("forum.communityLive")}
                                </span>
                            </div>

                            <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500">
                                {t("forum.title")}
                            </h1>
                            <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl mx-auto mb-12">
                                {t("forum.subtitle")} {t("forum.subtitleContinue")}
                            </p>

                            {/* Search & Actions */}
                            <div className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-3xl mx-auto">
                                <div className="relative w-full group">
                                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                                        <Search className="w-5 h-5 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder={t("forum.searchPlaceholder")}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 shadow-2xl shadow-indigo-500/5 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all text-base font-medium"
                                    />
                                    <div className="absolute right-4 inset-y-0 flex items-center">
                                        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                            ⌘ K
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href="/forum/new"
                                    className="w-full md:w-auto h-16 px-10 rounded-[2rem] bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C] font-black flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
                                >
                                    <Sparkles className="w-5 h-5" />
                                    {t("forum.newTopic")}
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* --- Stats & Members Strip --- */}
                <section className="container mx-auto px-4 mb-24 max-w-6xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { label: t("forum.topics"), value: stats.totalTopics, icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10" },
                            { label: t("forum.replies"), value: stats.totalReplies, icon: MessageCircle, color: "text-purple-500", bg: "bg-purple-500/10" },
                            { label: t("forum.members"), value: "2,000+", icon: Users, color: "text-indigo-500", bg: "bg-indigo-500/10" },
                            { label: t("forum.online"), value: "24", icon: Activity, color: "text-emerald-500", bg: "bg-emerald-500/10", live: true }
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="relative group p-6 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500/20 transition-all shadow-sm overflow-hidden"
                            >
                                <div className={cn("absolute top-0 right-0 w-24 h-24 blur-[60px] opacity-20 transition-opacity group-hover:opacity-40", stat.bg)} />
                                <div className="relative z-10 flex items-center gap-6">
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner", stat.bg)}>
                                        <stat.icon className={cn("w-6 h-6", stat.color)} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-black tracking-tight">{stat.value}</div>
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{stat.label}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* --- Main Content Grid --- */}
                <section className="container mx-auto px-4 max-w-6xl">
                    <div className="grid lg:grid-cols-12 gap-12">

                        {/* --- Categories List (Left) --- */}
                        <div className="lg:col-span-8 space-y-12">
                            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6">
                                <h2 className="text-2xl font-black flex items-center gap-3">
                                    <Hash className="w-6 h-6 text-indigo-500" />
                                    {t("forum.categories")}
                                </h2>
                                <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest bg-zinc-50 dark:bg-zinc-800 px-3 py-1 rounded-full">
                                    {filteredCategories.length} {t("forum.activeCategories")}
                                </div>
                            </div>

                            <div className="grid gap-6">
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <div key={i} className="h-40 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 animate-pulse" />
                                    ))
                                ) : (
                                    <AnimatePresence mode="popLayout">
                                        {filteredCategories.map((category, idx) => (
                                            <motion.div
                                                key={category.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.05 }}
                                            >
                                                <Link
                                                    href={`/forum/${category.slug}`}
                                                    className="group relative block p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all ring-offset-4 ring-offset-transparent active:scale-[0.98]"
                                                >
                                                    <div className="flex flex-col md:flex-row gap-8 items-start">
                                                        {/* Icon Box */}
                                                        <div className={cn(
                                                            "w-20 h-20 rounded-[1.8rem] flex items-center justify-center text-white shadow-2xl shrink-0 transition-all duration-500 group-hover:rotate-[10deg] group-hover:scale-110",
                                                            category.color || "bg-zinc-900"
                                                        )}>
                                                            <CategoryIcon category={category} className="w-9 h-9" />
                                                        </div>

                                                        {/* Content Area */}
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center justify-between mb-3">
                                                                <h3 className="text-2xl font-black group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors tracking-tight">
                                                                    {category.name}
                                                                </h3>
                                                                <div className="flex items-center gap-2">
                                                                    {category.isLocked && (
                                                                        <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                                                                            <Lock className="w-4 h-4 text-zinc-400" />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <p className="text-zinc-500 dark:text-zinc-400 text-base mb-8 line-clamp-2 leading-relaxed font-medium">
                                                                {category.description || t("forum.joinDiscussion")}
                                                            </p>

                                                            {/* Latest Post Miniature */}
                                                            {category.topics[0] && (
                                                                <div className="flex items-center gap-4 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700/50 mb-6 group-hover:bg-white dark:group-hover:bg-zinc-800 transition-colors">
                                                                    <Avatar name={category.topics[0].author.name || category.topics[0].author.username} className="w-6 h-6" />
                                                                    <div className="text-xs font-bold text-zinc-600 dark:text-zinc-300 truncate flex-1">
                                                                        {category.topics[0].title}
                                                                    </div>
                                                                    <div className="text-[10px] font-black text-zinc-400 uppercase shrink-0">
                                                                        {formatDate(category.topics[0].updatedAt)}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Meta Pills */}
                                                            <div className="flex items-center gap-4">
                                                                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700">
                                                                    <MessageSquare className="w-4 h-4 text-indigo-500" />
                                                                    <span className="text-sm font-black tracking-tight">{category._count.topics}</span>
                                                                    <span className="text-[10px] font-bold text-zinc-400 uppercase ml-1">{t("forum.topicsLabel")}</span>
                                                                </div>
                                                                <div className="flex -space-x-2">
                                                                    {[1, 2, 3].map(i => (
                                                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-200 dark:bg-zinc-800" />
                                                                    ))}
                                                                    <div className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center text-[8px] font-black text-zinc-500">
                                                                        +1
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Arrow Action */}
                                                        <div className="hidden lg:flex self-center w-14 h-14 rounded-full bg-zinc-50 dark:bg-zinc-800 items-center justify-center text-zinc-300 group-hover:bg-indigo-600 group-hover:text-[#0B0B0C] group-hover:rotate-[-45deg] transition-all duration-300">
                                                            <ArrowRight className="w-6 h-6" />
                                                        </div>
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>
                        </div>

                        {/* --- Sidebar (Right) --- */}
                        <aside className="lg:col-span-4 space-y-10">

                            {/* Trending Topics Card */}
                            <div className="relative group rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-[#0B0B0C] shadow-[0_20px_50px_rgba(79,70,229,0.3)] overflow-hidden">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full blur-[60px] -mr-16 -mt-16 animate-pulse" />
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                                            <Flame className="w-6 h-6 text-lime-400" fill="currentColor" />
                                        </div>
                                        <h3 className="text-xl font-black tracking-tight">{t("forum.trendingNow")}</h3>
                                    </div>

                                    <div className="space-y-4 mb-8">
                                        {loading ? [1, 2, 3].map(i => <div key={i} className="h-4 bg-white/10 rounded-full w-full" />) :
                                            recentTopics.slice(0, 3).map((topic, i) => (
                                                <Link key={i} href={`/forum/topic/${topic.slug}`} className="block group/item">
                                                    <div className="text-sm font-bold leading-tight mb-1 group-hover/item:text-indigo-200 transition-colors line-clamp-2">
                                                        {topic.title}
                                                    </div>
                                                    <div className="text-[10px] font-black uppercase text-indigo-200/50 flex items-center gap-2">
                                                        <span className="w-1 h-1 rounded-full bg-indigo-300" />
                                                        {topic._count.replies} {t("forum.repliesLabel")}
                                                    </div>
                                                </Link>
                                            ))}
                                    </div>

                                    <Link
                                        href="/forum/trending"
                                        className="w-full py-4 bg-white hover:bg-indigo-50 text-indigo-600 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-lg transition-all flex items-center justify-center gap-2"
                                    >
                                        {t("forum.exploreTrending")}
                                        <ArrowUpRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Top Contributors */}
                            <div className="rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-8">
                                <h3 className="text-lg font-black mb-8 flex items-center gap-3">
                                    <Crown className="w-5 h-5 text-amber-500" />
                                    {t("forum.topContributors")}
                                </h3>
                                <div className="space-y-6">
                                    {[
                                        { name: "Admin", rank: 1, points: "2.4k", badge: t("forum.badgeLegend") || "Legend" },
                                        { name: "Power User", rank: 2, points: "1.8k", badge: t("forum.badgePro") || "Pro" },
                                    ].map((user, i) => (
                                        <div key={i} className="flex items-center gap-4 group">
                                            <div className="relative">
                                                <Avatar name={user.name} className="w-12 h-12 text-sm shadow-md" />
                                                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black flex items-center justify-center text-[9px] font-black border-2 border-white dark:border-zinc-900">
                                                    {user.rank}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-black truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                    {user.name}
                                                </div>
                                                <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                                                    {user.badge} • {user.points} {t("forum.points")}
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ChevronRight className="w-4 h-4" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Live Discord Activity */}
                            <div className="rounded-[2.5rem] bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-900/30 p-8 relative overflow-hidden">
                                <div className="absolute top-4 right-4 animate-pulse">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                                </div>
                                <h3 className="text-sm font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                    <Globe className="w-4 h-4" />
                                    {t("forum.communityHub") || "Community Hub"}
                                </h3>
                                <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6">
                                    {t("forum.communityHubDesc") || "Connect with developers in real-time. Share your setup, ask for reviews, and build together."}
                                </p>
                                <button className="flex items-center gap-2 text-xs font-black text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest">
                                    {t("forum.joinDiscord") || "Join Discord Server"} <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>

                        </aside>
                    </div>
                </section>

                {/* --- Bottom Features Strip --- */}
                <section className="container mx-auto px-4 mt-32 max-w-6xl">
                    <div className="grid md:grid-cols-3 gap-12 text-center border-t border-zinc-100 dark:border-zinc-800 pt-24">
                        {[
                            { icon: Shield, title: t("forum.secureVerified") || "Secure & Verified", desc: t("forum.secureVerifiedDesc") || "Our community is moderated to ensure high-quality discussions and safety." },
                            { icon: ZapIcon, title: t("forum.instantSolved") || "Instant Solved", desc: t("forum.instantSolvedDesc") || "Get help within minutes with our global network of professional developers." },
                            { icon: Heart, title: t("forum.humanCentric") || "Human Centric", desc: t("forum.humanCentricDesc") || "Built by developers for developers. We value empathy and constructive feedback." }
                        ].map((item, i) => (
                            <div key={i} className="group">
                                <div className="w-16 h-16 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 flex items-center justify-center mx-auto mb-8 shadow-sm group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-[#0B0B0C] transition-all duration-300">
                                    <item.icon className="w-8 h-8" />
                                </div>
                                <h4 className="text-xl font-black mb-4 tracking-tight">{item.title}</h4>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

            </main>
            <Footer />
        </div>
    );
}

export default function ForumPage() {
    return (
        <LanguageProvider>
            <ForumContent />
        </LanguageProvider>
    );
}
