"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
    ArrowLeft, Search, HelpCircle, MessageCircle, Book, Video,
    ChevronRight, ChevronDown, Ticket, ThumbsUp, Sparkles, ArrowUp
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, AnimatePresence, useScroll, useSpring, useTransform, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

// --- TYPES ---
interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
    viewCount: number;
    helpfulCount: number;
}

// --- ANIMATION VARIANTS ---
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.05, delayChildren: 0.1 }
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
            <div className="absolute top-[-20%] left-[30%] w-[50rem] h-[50rem] rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-[120px]" />
            <div className="absolute bottom-[10%] right-[10%] w-[40rem] h-[40rem] rounded-full bg-fuchsia-500/5 dark:bg-fuchsia-500/10 blur-[100px]" />
        </div>
    );
}

// 2. Spotlight Card (Interactive Category)
function SpotlightCard({
    children,
    className = "",
    onClick,
    isActive = false
}: {
    children: React.ReactNode,
    className?: string,
    onClick?: () => void,
    isActive?: boolean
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
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setOpacity(1)}
            onMouseLeave={() => setOpacity(0)}
            className={cn(
                "relative overflow-hidden rounded-[2rem] border transition-all duration-300 cursor-pointer group",
                isActive
                    ? "bg-violet-50 dark:bg-violet-900/20 border-violet-500 shadow-lg shadow-violet-500/10 scale-[1.02]"
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-xl",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-10"
                style={{
                    opacity,
                    background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(139, 92, 246, 0.1), transparent 40%)`,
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
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 z-50 origin-left"
            style={{ scaleX } as any}
        />
    );
}

// --- MAIN CONTENT ---

function HelpContent() {
    const { t } = useLanguage();
    const [openFaq, setOpenFaq] = useState<string | null>(null);
    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const { scrollYProgress } = useScroll();

    // Hero Animations
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    const categories = [
        { icon: HelpCircle, title: t("public.help.gettingStarted") || "Getting Started", category: "getting-started", color: "from-violet-500 to-purple-600" },
        { icon: MessageCircle, title: t("public.help.accountSettings") || "Account & Billing", category: "account", color: "from-emerald-500 to-teal-500" },
        { icon: Book, title: t("public.help.integrations") || "Integrations", category: "technical", color: "from-blue-500 to-indigo-500" },
        { icon: Video, title: t("public.help.troubleshooting") || "Troubleshooting", category: "general", color: "from-amber-500 to-lime-500" },
    ];

    const defaultFaqs: FAQItem[] = [
        { id: "1", question: "How do I create my first digital twin?", answer: "Simply sign up, click 'Create Twin', and follow the guided setup process. You'll be able to customize your twin's knowledge, personality, and appearance.", category: "getting-started", viewCount: 0, helpfulCount: 0 },
        { id: "2", question: "How long does it take to train my digital twin?", answer: "Initial training takes about 10-15 minutes. Advanced training with custom data may take longer depending on the amount of information provided.", category: "getting-started", viewCount: 0, helpfulCount: 0 },
        { id: "3", question: "Can I use my digital twin on my own website?", answer: "Yes! We provide embed codes and API access for all Pro and Enterprise plans. You can integrate your twin into any website or application.", category: "technical", viewCount: 0, helpfulCount: 0 },
        { id: "4", question: "How do I upgrade my subscription?", answer: "Go to Settings > Billing > Change Plan. You can upgrade instantly and the price difference will be prorated.", category: "account", viewCount: 0, helpfulCount: 0 },
        { id: "5", question: "Why isn't my twin responding correctly?", answer: "Try retraining your twin with more specific data. Make sure your knowledge base is up-to-date and accurately reflects your expertise.", category: "general", viewCount: 0, helpfulCount: 0 },
    ];

    useEffect(() => {
        const fetchFAQ = async () => {
            try {
                const res = await fetch("/api/faq?published=true");
                const data = await res.json();
                if (data && Array.isArray(data.faqItems) && data.faqItems.length > 0) {
                    setFaqs(data.faqItems);
                } else {
                    setFaqs(defaultFaqs);
                }
            } catch (error) {
                console.error("Error fetching FAQ:", error);
                setFaqs(defaultFaqs);
            }
        };
        fetchFAQ();
    }, []);

    const markHelpful = async (id: string) => {
        const target = faqs.find(faq => faq.id === id);
        if (!target) return;
        const newHelpfulCount = (target.helpfulCount || 0) + 1;
        setFaqs(faqs.map(faq => faq.id === id ? { ...faq, helpfulCount: newHelpfulCount } : faq));
        
        try {
            await fetch("/api/faq", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, helpfulCount: newHelpfulCount })
            });
        } catch (err) {
            console.error("Error persisting helpful vote:", err);
        }
    };

    const filteredFaqs = faqs.filter(faq => {
        const matchesSearch = !searchQuery ||
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !activeCategory || 
            faq.category === activeCategory || 
            (activeCategory === "account" && faq.category === "billing");
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-violet-500/30">
            <PublicNavbar />
            <ModernBackground />
            <ScrollProgress />

            <main className="pt-32 pb-24 relative z-10">

                <motion.section
                    style={{ y: yHero, opacity: opacityHero } as any}
                    className="container mx-auto px-4 mb-20 max-w-4xl text-center"
                >
                    <Link href="/">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 mb-8 text-zinc-500 hover:text-violet-600 transition-colors group cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-sm font-medium">Back to Home</span>
                        </motion.div>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/50 mb-6 backdrop-blur-sm mx-auto"
                    >
                        <HelpCircle className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        <span className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wide">
                            {t("public.help.badge") || "Help Center"}
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-bold mb-8 tracking-tight"
                    >
                        {t("public.help.title") || "How can we"}{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                            {t("public.help.titleHighlight") || "help you?"}
                        </span>
                    </motion.h1>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative max-w-2xl mx-auto"
                    >
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                        <input
                            type="text"
                            placeholder={t("public.help.searchPlaceholder") || "Search for articles, guides, and more..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-16 pr-6 py-5 rounded-[1.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl shadow-zinc-200/20 dark:shadow-black/20 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-lg placeholder:text-zinc-400"
                        />
                    </motion.div>
                </motion.section>

                <motion.section
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="container mx-auto px-4 mb-24 max-w-5xl"
                >
                    <div className="flex items-center gap-3 mb-8 justify-center">
                        <div className="h-px w-12 bg-zinc-200 dark:bg-zinc-800" />
                        <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">
                            {t("public.help.popularTopics") || "Browse Topics"}
                        </h2>
                        <div className="h-px w-12 bg-zinc-200 dark:bg-zinc-800" />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {categories.map((cat, idx) => {
                            const Icon = cat.icon;
                            return (
                                <motion.div key={cat.category} variants={itemVariants}>
                                    <SpotlightCard
                                        className="p-6 text-center h-full flex flex-col items-center justify-center gap-4"
                                        onClick={() => setActiveCategory(activeCategory === cat.category ? null : cat.category)}
                                        isActive={activeCategory === cat.category}
                                    >
                                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white shadow-lg shadow-black/5 transform transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                                            <Icon className="w-7 h-7" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm md:text-base mb-1">{cat.title}</h3>
                                            <p className="text-xs text-zinc-400 font-medium">
                                                {faqs.filter(f => f.category === cat.category || (cat.category === "account" && f.category === "billing")).length} articles
                                            </p>
                                        </div>
                                    </SpotlightCard>
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.section>

                <motion.section
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="container mx-auto px-4 max-w-3xl mb-32"
                >
                    <div className="flex items-center justify-between mb-8 px-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            {activeCategory ? (
                                <>
                                    <span className="text-zinc-400 font-normal">Topic:</span>
                                    <span>{categories.find(c => c.category === activeCategory)?.title}</span>
                                </>
                            ) : "Featured Questions"}
                        </h2>
                        {activeCategory && (
                            <button
                                onClick={() => setActiveCategory(null)}
                                className="text-sm font-bold text-violet-600 hover:text-violet-700 dark:hover:text-violet-400 bg-violet-50 dark:bg-violet-900/20 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                Clear Filter
                            </button>
                        )}
                    </div>

                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {filteredFaqs.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-16 text-center text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem]"
                                >
                                    <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p className="font-medium">No articles found matching your criteria.</p>
                                    <button
                                        onClick={() => { setSearchQuery(""); setActiveCategory(null); }}
                                        className="mt-4 text-violet-600 font-bold text-sm hover:underline"
                                    >
                                        Clear all filters
                                    </button>
                                </motion.div>
                            ) : (
                                filteredFaqs.map((faq) => (
                                    <motion.div
                                        layout
                                        key={faq.id}
                                        variants={itemVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="group rounded-[1.5rem] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
                                    >
                                        <button
                                            onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                                            className="w-full flex items-center justify-between p-6 text-left"
                                        >
                                            <span className="font-bold pr-8 text-lg group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                                {faq.question}
                                            </span>
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shrink-0",
                                                openFaq === faq.id
                                                    ? "bg-violet-600 text-white rotate-180"
                                                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 group-hover:bg-violet-100 dark:group-hover:bg-violet-900/30"
                                            )}>
                                                <ChevronDown className="w-5 h-5" />
                                            </div>
                                        </button>
                                        <AnimatePresence>
                                            {openFaq === faq.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                                >
                                                    <div className="px-6 pb-8">
                                                        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                                            <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed mb-6">
                                                                {faq.answer}
                                                            </p>
                                                            <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl">
                                                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Was this helpful?</span>
                                                                <div className="flex gap-2">
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); markHelpful(faq.id); }}
                                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:border-emerald-500 hover:text-emerald-500 transition-all shadow-sm"
                                                                    >
                                                                        <ThumbsUp className="w-3.5 h-3.5" />
                                                                        Yes ({faq.helpfulCount})
                                                                    </button>
                                                                    <button className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:border-rose-500 hover:text-rose-500 transition-all shadow-sm">
                                                                        No
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </motion.section>

                <motion.section
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="container mx-auto px-4 max-w-4xl"
                >
                    <SpotlightCard className="p-0 border-0 bg-transparent shadow-none hover:shadow-none">
                        <div className="relative rounded-[2.5rem] bg-gradient-to-br from-zinc-900 via-zinc-800 to-black p-12 md:p-16 text-center overflow-hidden shadow-2xl">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/30 rounded-full blur-[80px]" />
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-[80px]" />

                            <div className="relative z-10">
                                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-6 shadow-inner border border-white/20">
                                    <Ticket className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-3xl font-bold text-white mb-4">{t("public.help.stillNeedHelp") || "Still need help?"}</h3>
                                <p className="text-zinc-400 mb-8 max-w-md mx-auto text-lg">
                                    {t("public.help.contactSupport") || "Our support team is ready to help you with any questions. We usually respond within 24 hours."}
                                </p>
                                <Link href="/support">
                                    <button className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-lime-400 text-[#0B0B0C] font-bold hover:bg-lime-300 transition-colors text-lg">
                                        {t("public.help.openSupportTicket") || "Open Support Ticket"}
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </SpotlightCard>
                </motion.section>

            </main>
            <Footer />
        </div>
    );
}

export default function HelpPage() {
    return (
        <LanguageProvider>
            <HelpContent />
        </LanguageProvider>
    );
}
