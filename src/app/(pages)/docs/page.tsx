"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
    ArrowLeft, Book, Code, Zap, Settings, Shield,
    ChevronRight, Search, Terminal, Command, Layers,
    FileText, Sparkles, ArrowUp
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { getDocCategories } from "@/app/actions/docs";

// --- UTILS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

// --- TYPES ---
interface DocCategory {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    articles: { id: string; title: string; slug: string }[];
}

// --- COMPONENTS ---

// 1. Modern Background
function ModernBackground() {
    return (
        <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-zinc-50/50 dark:bg-[#050505] transition-colors duration-500">
            <div
                className="absolute inset-0 opacity-[0.3] dark:opacity-[0.15]"
                style={{
                    backgroundImage: `linear-gradient(to right, #8882 1px, transparent 1px), linear-gradient(to bottom, #8882 1px, transparent 1px)`,
                    backgroundSize: '4rem 4rem',
                    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000, transparent)'
                }}
            />
            <div className="absolute top-[-10%] right-[20%] w-[40rem] h-[40rem] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px]" />
            <div className="absolute bottom-[20%] left-[-10%] w-[30rem] h-[30rem] rounded-full bg-cyan-500/5 dark:bg-cyan-500/10 blur-[100px]" />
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
                "relative overflow-hidden rounded-[1.5rem] border transition-all duration-300 bg-white dark:bg-zinc-900",
                "border-zinc-200 dark:border-zinc-800",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-10"
                style={{
                    opacity,
                    background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(99, 102, 241, 0.1), transparent 40%)`,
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
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-cyan-500 to-blue-500 z-50 origin-left"
            style={{ scaleX }}
        />
    );
}

// --- MAIN CONTENT ---

function DocsContent() {
    const { t } = useLanguage();
    const [categories, setCategories] = useState<DocCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const { scrollYProgress } = useScroll();

    // Quick Links with translations
    const quickLinks = [
        {
            icon: Zap,
            title: t("docs.quickStart"),
            desc: t("docs.quickStartDesc"),
            href: "/docs/quick-start",
            bg: "bg-amber-500/10", text: "text-amber-500"
        },
        {
            icon: Terminal,
            title: t("docs.apiReference"),
            desc: t("docs.apiReferenceDesc"),
            href: "/docs/api-reference",
            bg: "bg-blue-500/10", text: "text-blue-500"
        },
        {
            icon: Settings,
            title: t("docs.configuration"),
            desc: t("docs.configurationDesc"),
            href: "/docs/configuration",
            bg: "bg-zinc-500/10", text: "text-zinc-500"
        },
        {
            icon: Shield,
            title: t("docs.security"),
            desc: t("docs.securityDesc"),
            href: "/docs/security",
            bg: "bg-emerald-500/10", text: "text-emerald-500"
        },
    ];

    // Hero Animations
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    useEffect(() => {
        async function loadCategories() {
            try {
                const data = await getDocCategories();
                setCategories(data as DocCategory[]);
            } catch (error) {
                console.error("Failed to load categories:", error);
            } finally {
                setLoading(false);
            }
        }
        loadCategories();
    }, []);

    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.articles.some(art => art.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">
            <ScrollProgress />
            <ModernBackground />
            <PublicNavbar />

            <main className="pt-32 pb-20 relative z-10">

                {/* HERO SECTION */}
                <motion.section
                    style={{ y: yHero, opacity: opacityHero }}
                    className="container mx-auto px-4 mb-20 max-w-6xl"
                >
                    <Link href="/">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 mb-8 text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group cursor-pointer"
                        >
                            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                            </div>
                            <span className="text-sm font-medium">{t("docs.backToHome")}</span>
                        </motion.div>
                    </Link>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                        <div className="max-w-2xl">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 mb-6 backdrop-blur-sm"
                            >
                                <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">{t("docs.developerHub")}</span>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-4xl md:text-6xl font-bold mb-6 tracking-tight"
                            >
                                {t("docs.title")}
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl"
                            >
                                {t("docs.subtitle")}
                            </motion.p>
                        </div>

                        {/* Search Bar - Command Palette Style */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="w-full lg:w-[450px]"
                        >
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                    <Search className="w-5 h-5 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={t("docs.searchPlaceholder")}
                                    className="w-full pl-12 pr-12 py-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-black/20 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                                />
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[10px] text-zinc-500 font-sans font-bold">
                                        <Command className="w-3 h-3" /> K
                                    </kbd>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.section>

                {/* QUICK LINKS */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="container mx-auto px-4 mb-20 max-w-6xl"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {quickLinks.map((link) => (
                            <Link key={link.title} href={link.href}>
                                <SpotlightCard className="h-full p-6 hover:shadow-lg transition-shadow group">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-300 ${link.bg} ${link.text}`}>
                                        <link.icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-lg mb-2 text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        {link.title}
                                    </h3>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-snug">
                                        {link.desc}
                                    </p>
                                </SpotlightCard>
                            </Link>
                        ))}
                    </div>
                </motion.section>

                {/* MAIN DOCS GRID */}
                <section className="container mx-auto px-4 max-w-6xl">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">{t("docs.guidesReferences")}</span>
                        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                    </div>

                    {loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <div key={n} className="space-y-4 animate-pulse">
                                    <div className="h-6 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
                                    <div className="space-y-2">
                                        {[1, 2, 3].map(i => <div key={i} className="h-10 w-full bg-zinc-100 dark:bg-zinc-900 rounded-lg" />)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCategories.map((category) => (
                                <motion.div
                                    key={category.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="flex flex-col"
                                >
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                                            <Book className="w-5 h-5 text-zinc-500" />
                                        </div>
                                        <h2 className="font-bold text-lg text-zinc-900 dark:text-white">{category.name}</h2>
                                    </div>

                                    <div className="flex flex-col gap-1">
                                        {category.articles.map((article) => (
                                            <Link
                                                key={article.id}
                                                href={`/docs/${article.slug}`}
                                                className="group flex items-center justify-between p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/50 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all"
                                            >
                                                <span className="text-sm text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 font-medium transition-colors">
                                                    {article.title}
                                                </span>
                                                <ChevronRight className="w-4 h-4 text-zinc-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            </Link>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* API CALLOUT SECTION */}
                    <div className="mt-24 mb-10">
                        <SpotlightCard className="p-0 border-0 bg-transparent shadow-none hover:shadow-none">
                            <div className="relative rounded-[2.5rem] bg-gradient-to-br from-zinc-900 to-black dark:from-white dark:to-zinc-200 text-white dark:text-black overflow-hidden p-8 md:p-12 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-12">
                                {/* Decorative Blurs */}
                                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/30 rounded-full blur-[100px] pointer-events-none" />
                                <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/30 rounded-full blur-[80px] pointer-events-none" />

                                <div className="relative z-10 max-w-xl">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 dark:bg-black/5 border border-white/20 dark:border-black/10 mb-6 backdrop-blur-md">
                                        <Code className="w-4 h-4" />
                                        <span className="text-xs font-bold uppercase tracking-wide">REST API</span>
                                    </div>
                                    <h3 className="text-3xl md:text-4xl font-bold mb-4">{t("docs.buildingCustom")}</h3>
                                    <p className="text-lg opacity-80 mb-8 leading-relaxed">
                                        {t("docs.buildingCustomDesc")}
                                    </p>
                                    <Link href="/docs/api-reference">
                                        <button className="px-8 py-4 rounded-full bg-white dark:bg-black text-black dark:text-white font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-xl">
                                            {t("docs.exploreApi")} <ArrowUp className="w-4 h-4 rotate-45" />
                                        </button>
                                    </Link>
                                </div>

                                {/* Code Snippet Visual */}
                                <div className="relative hidden md:block w-[450px] rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <div className="rounded-xl bg-[#1E1E1E] border border-white/10 p-6 shadow-2xl font-mono text-xs md:text-sm">
                                        <div className="flex gap-2 mb-4">
                                            <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                                            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                                            <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                                        </div>
                                        <div className="space-y-2 text-zinc-400">
                                            <div className="flex">
                                                <span className="text-purple-400 mr-2">curl</span>
                                                <span className="text-zinc-300">https://api.twinly.inc/v1/users \</span>
                                            </div>
                                            <div className="pl-4">
                                                <span className="text-blue-400">-H</span>
                                                <span className="text-green-400"> "Authorization: Bearer sk_test..."</span>
                                            </div>
                                            <div className="pt-4 text-zinc-500">// Response</div>
                                            <div className="text-green-400">{`{`}</div>
                                            <div className="pl-4">
                                                <span className="text-blue-300">"id"</span>: <span className="text-orange-300">"usr_8j291"</span>,
                                            </div>
                                            <div className="pl-4">
                                                <span className="text-blue-300">"status"</span>: <span className="text-orange-300">"active"</span>
                                            </div>
                                            <div className="text-green-400">{`}`}</div>
                                        </div>
                                    </div>
                                    {/* Reflection Glow */}
                                    <div className="absolute -inset-4 bg-indigo-500/20 blur-2xl -z-10" />
                                </div>
                            </div>
                        </SpotlightCard>
                    </div>

                </section >
            </main >

            <Footer />
        </div >
    );
}

export default function DocsPage() {
    return (
        <LanguageProvider>
            <DocsContent />
        </LanguageProvider>
    );
}
