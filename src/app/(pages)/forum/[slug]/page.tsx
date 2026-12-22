"use client";

import { getForumCategory } from "@/app/actions/forum";
import Link from "next/link";
import {
    ArrowLeft, MessageSquare, Pin, CheckCircle, Lock, Eye,
    Clock, Hash, ChevronRight, Sparkles, Users, Flame,
    Search, Calendar, MoreHorizontal, MessageCircle,
    ArrowUpRight, SlidersHorizontal, Filter, Inbox
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- Types ---
interface Topic {
    id: string;
    title: string;
    slug: string;
    isPinned: boolean;
    isSolved: boolean;
    isLocked: boolean;
    viewCount: number;
    createdAt: Date;
    updatedAt: Date;
    author: { id: string; name: string | null; username: string; image?: string };
    _count: { replies: number };
}

interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    isLocked: boolean;
    topics: Topic[];
}

type FilterType = "all" | "unsolved" | "solved" | "popular";
type SortType = "latest" | "oldest" | "popular" | "replies";

// --- Components ---

function Avatar({ name, className }: { name: string; className?: string }) {
    const colors = ["bg-indigo-500", "bg-emerald-500", "bg-violet-500", "bg-amber-500", "bg-rose-500", "bg-cyan-500"];
    const colorIndex = name.length % colors.length;
    return (
        <div className={cn(`flex items-center justify-center rounded-full text-white font-bold shrink-0 shadow-sm ${colors[colorIndex]}`, className)}>
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

const ShimmerButton = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
    return (
        <Link
            href={href}
            className={cn(
                "group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-[1.5rem] bg-zinc-900 dark:bg-white px-8 font-black text-white dark:text-zinc-900 shadow-xl transition-all hover:scale-105 active:scale-95",
                className
            )}
        >
            <span className="relative z-10 flex items-center gap-2 uppercase tracking-widest text-[10px]">{children}</span>
        </Link>
    );
};

// --- Background Pattern ---
function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden text-zinc-100 dark:text-zinc-900">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#80808012_1.5px,transparent_1.5px)] bg-[size:40px_40px]" />
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-500/5 to-transparent" />
        </div>
    );
}

function CategoryContent() {
    const { t } = useLanguage();
    const params = useParams();
    const slug = params.slug as string;

    const [category, setCategory] = useState<Category | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<FilterType>("all");
    const [sort, setSort] = useState<SortType>("latest");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        async function loadCategory() {
            try {
                const data = await getForumCategory(slug);
                if (!data) notFound();
                setCategory(data as Category);
            } catch (error) {
                console.error("Failed to load category:", error);
            } finally {
                setLoading(false);
            }
        }
        loadCategory();
    }, [slug]);

    const filteredTopics = useMemo(() => {
        if (!category) return [];
        let topics = [...category.topics];

        if (searchQuery) {
            topics = topics.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        switch (filter) {
            case "unsolved": topics = topics.filter(t => !t.isSolved); break;
            case "solved": topics = topics.filter(t => t.isSolved); break;
            case "popular": topics = topics.filter(t => t._count.replies > 2); break;
        }

        const pinned = topics.filter(t => t.isPinned);
        const regular = topics.filter(t => !t.isPinned);

        switch (sort) {
            case "oldest": regular.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()); break;
            case "popular": regular.sort((a, b) => b.viewCount - a.viewCount); break;
            case "replies": regular.sort((a, b) => b._count.replies - a._count.replies); break;
            default: regular.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        }

        return [...pinned, ...regular];
    }, [category, filter, sort, searchQuery]);

    const formatDate = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-background">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-6"
            >
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500/20 rounded-full" />
                    <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <span className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 animate-pulse">{t("forum.syncingData")}</span>
            </motion.div>
        </div>
    );

    if (!category) return null;

    return (
        <div className="min-h-screen bg-[#fafafa] dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30 transition-colors duration-500">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-32 container mx-auto px-4 max-w-6xl">

                {/* --- Header Section --- */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-16">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-start gap-8">
                            <div className={cn(
                                "w-24 h-24 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl shrink-0 rotate-6 hover:rotate-0 transition-transform duration-500",
                                category.color || "bg-zinc-900"
                            )}>
                                <Hash className="w-12 h-12" />
                            </div>
                            <div>
                                <Link href="/forum" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-indigo-600 mb-4 transition-colors group">
                                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                    {t("forum.communityHub")}
                                </Link>
                                <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3">{category.name}</h1>
                                <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-base font-medium leading-relaxed">{category.description}</p>
                            </div>
                        </div>
                        {!category.isLocked && (
                            <ShimmerButton href={`/forum/new?category=${category.id}`}>
                                <Sparkles className="w-4 h-4" /> {t("forum.newTopic")}
                            </ShimmerButton>
                        )}
                    </div>
                </motion.div>

                {/* --- Filter & Tools Bar --- */}
                <div className="sticky top-24 z-40 mb-12">
                    <div className="p-3 rounded-[2rem] bg-white/70 dark:bg-zinc-900/70 backdrop-blur-2xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-2xl shadow-indigo-500/5 transition-all">
                        <div className="flex flex-col lg:flex-row gap-6 justify-between items-center">

                            {/* Filter Tabs */}
                            <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-2xl overflow-x-auto scrollbar-hide w-full lg:w-auto">
                                {[
                                    { key: "all", label: t("forum.allTopics"), icon: Inbox },
                                    { key: "unsolved", label: t("forum.unsolved"), icon: MessageSquare },
                                    { key: "solved", label: t("forum.solved"), icon: CheckCircle },
                                    { key: "popular", label: t("forum.popular"), icon: Flame },
                                ].map((f) => (
                                    <button
                                        key={f.key}
                                        onClick={() => setFilter(f.key as FilterType)}
                                        className={cn(
                                            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                            filter === f.key
                                                ? "bg-white dark:bg-zinc-700 text-indigo-600 dark:text-white shadow-xl"
                                                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                                        )}
                                    >
                                        <f.icon className="w-4 h-4" /> {f.label}
                                    </button>
                                ))}
                            </div>

                            {/* Search & Sort */}
                            <div className="flex items-center gap-4 w-full lg:w-auto">
                                <div className="relative flex-1 lg:w-80 group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder={t("forum.filterTopics")}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-11 pr-5 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/50 border-2 border-transparent focus:border-indigo-500/30 text-sm font-medium focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <SlidersHorizontal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                                    <select
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value as SortType)}
                                        className="appearance-none pl-11 pr-10 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/50 border-none outline-none text-xs font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/5"
                                    >
                                        <option value="latest">{t("forum.latest")}</option>
                                        <option value="popular">{t("forum.mostViewed")}</option>
                                        <option value="replies">{t("forum.mostReplies")}</option>
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- Topic List --- */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {filteredTopics.length > 0 ? filteredTopics.map((topic, idx) => (
                            <motion.div
                                key={topic.id}
                                layout
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.2, delay: idx * 0.02 }}
                            >
                                <Link
                                    href={`/forum/topic/${topic.slug}`}
                                    className={cn(
                                        "group relative flex flex-col md:flex-row md:items-center gap-8 p-6 rounded-[2.5rem] border transition-all duration-300",
                                        "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800/50",
                                        "hover:border-indigo-500/20 hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-1",
                                        topic.isPinned && "border-indigo-200/50 dark:border-indigo-500/20 bg-indigo-50/10 dark:bg-indigo-500/5"
                                    )}
                                >
                                    {/* Author & Status Column */}
                                    <div className="flex items-center gap-6 md:w-48 shrink-0">
                                        <Avatar name={topic.author.username} className="w-14 h-14 text-sm shadow-xl ring-4 ring-white dark:ring-zinc-900" />
                                        <div className="min-w-0">
                                            <div className="text-sm font-black truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{topic.author.username}</div>
                                            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mt-1">{formatDate(topic.createdAt)}</div>
                                        </div>
                                    </div>

                                    {/* Main Content Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                            {topic.isPinned && (
                                                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 text-[#0B0B0C] text-[9px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                                                    <Pin className="w-3 h-3" /> {t("forum.pinned")}
                                                </span>
                                            )}
                                            {topic.isSolved && (
                                                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                                                    <CheckCircle className="w-3 h-3" /> {t("forum.solved")}
                                                </span>
                                            )}
                                            {topic.isLocked && (
                                                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-black text-[9px] font-black uppercase tracking-widest">
                                                    <Lock className="w-3 h-3" /> {t("forum.locked")}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-xl md:text-2xl font-black group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all tracking-tight leading-tight">
                                            {topic.title}
                                        </h3>
                                    </div>

                                    {/* Stats & Action Column */}
                                    <div className="flex items-center gap-8 md:gap-12 shrink-0 border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800 pt-6 md:pt-0 md:pl-12">
                                        <div className="text-center group-hover:scale-110 transition-transform">
                                            <div className="text-2xl font-black tracking-tighter">{topic._count.replies}</div>
                                            <div className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">{t("forum.repliesCount")}</div>
                                        </div>
                                        <div className="text-center opacity-40 group-hover:opacity-100 transition-opacity">
                                            <div className="text-2xl font-black tracking-tighter">{topic.viewCount}</div>
                                            <div className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">{t("forum.viewsCount")}</div>
                                        </div>
                                        <div className="w-14 h-14 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-300 group-hover:bg-indigo-600 group-hover:text-[#0B0B0C] transition-all duration-300">
                                            <ChevronRight className="w-6 h-6" />
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        )) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="py-32 text-center rounded-[3rem] border-2 border-dashed border-zinc-200 dark:border-zinc-800"
                            >
                                <div className="w-24 h-24 bg-white dark:bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                                    <Inbox className="w-10 h-10 text-zinc-300" />
                                </div>
                                <h3 className="text-2xl font-black mb-3">{t("forum.noTopicsFound")}</h3>
                                <p className="text-zinc-500 font-medium max-w-xs mx-auto mb-10">{t("forum.beFirstDiscussion")}</p>
                                <ShimmerButton href={`/forum/new?category=${category.id}`}>
                                    <Sparkles className="w-4 h-4" /> Start Thread
                                </ShimmerButton>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* --- Pagination Placeholder --- */}
                <div className="mt-20 flex justify-center items-center gap-4">
                    <button className="px-6 py-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-black uppercase tracking-widest opacity-50 cursor-not-allowed">Previous</button>
                    <div className="flex gap-2">
                        {[1, 2, 3].map(p => (
                            <div key={p} className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold", p === 1 ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-zinc-500")}>
                                {p}
                            </div>
                        ))}
                    </div>
                    <button className="px-6 py-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-black uppercase tracking-widest hover:border-indigo-500 transition-colors">Next</button>
                </div>

            </main>
            <Footer />
        </div>
    );
}

function ChevronDown(props: any) {
    return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
}

export default function CategoryPage() {
    return (
        <LanguageProvider>
            <CategoryContent />
        </LanguageProvider>
    );
}