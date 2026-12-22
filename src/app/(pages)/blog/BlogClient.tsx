"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
    Calendar, Clock, ArrowRight, Search, Sparkles,
    ArrowUp, Mail, ChevronRight, Flame
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { getPublishedBlogPosts } from "@/app/actions/blog";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";

// --- UTILS & HELPERS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

const getCategoryStyle = (category: string) => {
    switch (category) {
        case 'Engineering': return { bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/20' };
        case 'Product': return { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20' };
        case 'Design': return { bg: 'bg-pink-500/10', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-500/20' };
        case 'AI': return { bg: 'bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-500/20' };
        default: return { bg: 'bg-zinc-500/10', text: 'text-zinc-600 dark:text-zinc-400', border: 'border-zinc-500/20' };
    }
};

// --- VISUAL COMPONENTS ---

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
            <div className="absolute top-[-10%] right-[-10%] w-[50rem] h-[50rem] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute bottom-[20%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-[100px]" />
        </div>
    );
}

function SpotlightCard({
    children,
    className = "",
    contentClassName = "",
    noHover = false
}: {
    children: React.ReactNode,
    className?: string,
    contentClassName?: string,
    noHover?: boolean
}) {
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
                !noHover && "hover:shadow-2xl hover:shadow-violet-500/5 hover:-translate-y-1",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-10"
                style={{
                    opacity,
                    background: `radial-gradient(800px circle at ${position.x}px ${position.y}px, rgba(139, 92, 246, 0.1), transparent 40%)`,
                }}
            />
            <div className={cn("relative w-full h-full z-0", contentClassName)}>{children}</div>
        </div>
    );
}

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
                    initial={{ opacity: 0, scale: 0.5, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.5, y: 20 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-full shadow-lg border border-zinc-200 dark:border-zinc-800 group hover:scale-110 transition-transform"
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

function SkeletonLoader() {
    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col h-[400px] bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                    <div className="h-48 bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                    <div className="p-6 space-y-4 flex-1">
                        <div className="h-6 w-20 bg-zinc-100 dark:bg-zinc-800 rounded-full animate-pulse" />
                        <div className="h-8 w-3/4 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                        <div className="h-4 w-full bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                        <div className="mt-auto pt-4 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                            <div className="h-4 w-24 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function BlogContent() {
    const { t } = useLanguage();
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const { scrollYProgress } = useScroll();

    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    const categories = [
        { value: "All", label: t("public.blog.categoryAll") || "All" },
        { value: "Product", label: t("public.blog.categoryProduct") || "Product" },
        { value: "Engineering", label: t("public.blog.categoryEngineering") || "Engineering" },
        { value: "Design", label: t("public.blog.categoryDesign") || "Design" },
        { value: "AI", label: t("public.blog.categoryAI") || "AI & ML" },
        { value: "Company", label: t("public.blog.categoryCompany") || "Company" },
    ];

    useEffect(() => {
        const loadPosts = async () => {
            const result = await getPublishedBlogPosts();
            if (result.success && result.data) setPosts(result.data);
            setLoading(false);
        };
        loadPosts();
    }, []);

    const filteredPosts = posts.filter(post => {
        const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
        const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const featuredPost = posts.find(post => post.featured) || posts[0];
    const regularPosts = selectedCategory === "All" && !searchQuery
        ? posts.filter(post => post.id !== featuredPost?.id)
        : filteredPosts;

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-violet-500/30">
            <ScrollProgress />
            <ModernBackground />
            <PublicNavbar />

            <main className="relative z-10 flex-grow pt-32 md:pt-40 pb-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div style={{ y: yHero, opacity: opacityHero }} className="text-center mb-20 md:mb-24">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 backdrop-blur-md mb-8 shadow-sm">
                            <Sparkles className="w-4 h-4 text-violet-500" />
                            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{t("public.blog.subtitle") || "The Twinly Journal"}</span>
                        </motion.div>
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8">
                            {t("public.blog.heroTitleLine1") || "Refining the"}<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-600 dark:from-violet-400 dark:via-indigo-400 dark:to-violet-400 animate-gradient-x">
                                {t("public.blog.heroTitleHighlight") || "Narrative."}
                            </span>
                        </motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                            {t("public.blog.heroSubtitle") || "Insights on digital identity, AI architecture, and the future of work."}
                        </motion.p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="sticky top-24 z-30 mb-16 px-4">
                        <div className="p-2 rounded-[2rem] bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200/50 dark:border-white/10 shadow-xl shadow-zinc-200/20 dark:shadow-black/20 flex flex-col md:flex-row gap-2 max-w-4xl mx-auto">
                            <div className="flex-1 overflow-x-auto thin-scrollbar flex items-center gap-1 p-1">
                                {categories.map(cat => (
                                    <button key={cat.value} onClick={() => setSelectedCategory(cat.value)} className={`px-5 py-2.5 rounded-[1.5rem] text-sm font-medium transition-all whitespace-nowrap ${selectedCategory === cat.value ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md" : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:text-zinc-400"}`}>
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                            <div className="w-full md:w-72 relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-violet-500 transition-colors" />
                                <input type="text" placeholder={t("public.blog.searchPlaceholder") || "Search articles..."} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full h-full min-h-[48px] pl-11 pr-6 rounded-[1.5rem] bg-zinc-50 dark:bg-zinc-950/50 border-none focus:ring-2 focus:ring-violet-500/20 text-sm transition-all" />
                            </div>
                        </div>
                    </motion.div>

                    {loading ? (
                        <SkeletonLoader />
                    ) : regularPosts.length === 0 ? (
                        <div className="text-center py-32 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-[3rem] border border-zinc-200 dark:border-zinc-800">
                            <Search className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{t("public.blog.noPostsFound") || "No articles found"}</h3>
                            <p className="text-zinc-500 mb-6">{t("public.blog.tryAdjustingFilters") || "Try adjusting your filters."}</p>
                            <Button variant="outline" className="rounded-full" onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}>
                                {t("public.blog.clearFilters") || "Clear Filters"}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-16">
                            {selectedCategory === "All" && !searchQuery && featuredPost && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
                                    <SpotlightCard
                                        className="group border-zinc-200 dark:border-zinc-800 overflow-hidden"
                                        contentClassName="flex flex-col lg:flex-row gap-0 p-0"
                                    >
                                        <div className="w-full lg:w-3/5 relative min-h-[300px] lg:min-h-[600px] overflow-hidden shrink-0">
                                            {featuredPost.coverImage ? (
                                                <img src={featuredPost.coverImage} alt={featuredPost.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                            ) : (
                                                <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-800" />
                                            )}
                                            <div className="absolute top-6 left-6 z-20">
                                                <span className="px-4 py-2 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-full text-xs font-bold text-violet-600 uppercase tracking-wider border border-white/20 shadow-lg flex items-center gap-2">
                                                    <Flame className="w-3 h-3 fill-violet-600" />
                                                    {t("public.blog.featured") || "Featured"}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="w-full lg:w-2/5 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white dark:bg-zinc-900 relative">
                                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getCategoryStyle(featuredPost.category).bg} ${getCategoryStyle(featuredPost.category).text} ${getCategoryStyle(featuredPost.category).border}`}>
                                                    {featuredPost.category}
                                                </span>
                                                <span className="text-zinc-400 text-xs flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {featuredPost.readTime}
                                                </span>
                                            </div>
                                            <Link href={`/blog/${featuredPost.slug}`} className="block">
                                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-zinc-900 dark:text-white mb-6 leading-[1.1] group-hover:text-violet-600 transition-colors">
                                                    {featuredPost.title}
                                                </h2>
                                            </Link>
                                            <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 line-clamp-3 leading-relaxed">
                                                {featuredPost.excerpt}
                                            </p>
                                            <div className="flex items-center gap-4 mt-auto pt-8 border-t border-zinc-100 dark:border-zinc-800">
                                                <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold text-lg">{featuredPost.author.charAt(0)}</div>
                                                <div>
                                                    <p className="font-bold text-zinc-900 dark:text-white">{featuredPost.author}</p>
                                                    <p className="text-xs text-zinc-500">{new Date(featuredPost.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                                </div>
                                                <Link href={`/blog/${featuredPost.slug}`} className="ml-auto w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center group-hover:bg-zinc-900 group-hover:border-zinc-900 dark:group-hover:bg-white dark:group-hover:border-white transition-all">
                                                    <ArrowRight className="w-5 h-5 text-zinc-400 group-hover:text-white dark:group-hover:text-zinc-900" />
                                                </Link>
                                            </div>
                                        </div>
                                    </SpotlightCard>
                                </motion.div>
                            )}

                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {regularPosts.map((post, index) => (
                                    <motion.div key={post.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }}>
                                        <Link href={`/blog/${post.slug}`} className="h-full block">
                                            <SpotlightCard
                                                className="group h-full"
                                                contentClassName="flex flex-col p-0 h-full w-full"
                                            >
                                                <div className="relative aspect-[16/10] overflow-hidden border-b border-zinc-100 dark:border-zinc-800/50">
                                                    {post.coverImage && <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                                                    <div className="absolute top-4 left-4">
                                                        <span className={`px-2.5 py-1 rounded-[0.8rem] text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-sm border ${getCategoryStyle(post.category).bg} ${getCategoryStyle(post.category).text} ${getCategoryStyle(post.category).border} bg-opacity-90`}>
                                                            {post.category}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="p-6 flex flex-col flex-1">
                                                    <div className="flex items-center gap-3 text-xs text-zinc-500 mb-4">
                                                        <div className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(post.createdAt).toLocaleDateString()}</div>
                                                        <div className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                                                        <div className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</div>
                                                    </div>
                                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 leading-snug group-hover:text-violet-600 transition-colors line-clamp-2">{post.title}</h3>
                                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 line-clamp-2 leading-relaxed flex-1">{post.excerpt}</p>
                                                    <div className="flex items-center gap-3 mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800/50">
                                                        <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-600 dark:text-zinc-400">{post.author.charAt(0)}</div>
                                                        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{post.author}</span>
                                                        <span className="ml-auto text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Read <ChevronRight className="w-3 h-3" /></span>
                                                    </div>
                                                </div>
                                            </SpotlightCard>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-32 relative rounded-[3rem] overflow-hidden px-6 py-20 text-center text-white isolate shadow-2xl shadow-violet-900/20">
                        <div className="absolute inset-0 bg-zinc-900 dark:bg-black z-[-2]" />
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-transparent to-indigo-600/20 z-[-1]" />
                        <div className="absolute -top-24 -right-24 w-[500px] h-[500px] bg-violet-500 rounded-full blur-[120px] opacity-20 z-[-1]" />
                        <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] bg-indigo-500 rounded-full blur-[100px] opacity-20 z-[-1]" />
                        <div className="max-w-xl mx-auto space-y-8 relative z-10">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-[1.5rem] bg-white/5 border border-white/10 backdrop-blur-xl mb-2 shadow-inner"><Mail className="w-7 h-7 text-white" /></div>
                            <div>
                                <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{t("public.blog.newsletter.title") || "Stay ahead of the curve"}</h2>
                                <p className="text-lg text-zinc-400">{t("public.blog.newsletter.subtitle") || "Weekly insights on AI architecture and digital identity. No spam, ever."}</p>
                            </div>
                            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                                <input type="email" placeholder={t("public.blog.newsletter.emailPlaceholder") || "Enter your email address"} className="flex-1 px-6 py-4 rounded-full bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:bg-white/10 backdrop-blur-sm transition-all" />
                                <Button size="lg" className="rounded-full bg-white text-zinc-950 hover:bg-zinc-200 h-auto py-4 px-8 font-bold text-base shadow-lg shadow-white/10">{t("public.blog.newsletter.subscribe") || "Subscribe"}</Button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
