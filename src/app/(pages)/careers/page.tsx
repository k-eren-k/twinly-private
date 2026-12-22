"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
    ArrowRight, MapPin, Briefcase, Clock, ChevronRight,
    Users, Heart, Zap, Globe, Sparkles, Coffee,
    Laptop, GraduationCap, DollarSign, Rocket, Search, Star
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { getPublicCareers } from "@/app/actions/careers";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";

// --- UTILS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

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
            <div className="absolute top-[20%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px] animate-pulse" style={{ animationDuration: '10s' }} />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50rem] h-[50rem] rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-[100px]" />
        </div>
    );
}

// 2. Spotlight Card
function SpotlightCard({ children, className = "", noHover = false }: { children: React.ReactNode, className?: string, noHover?: boolean }) {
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
                !noHover && "hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1",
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

// --- DATA ---
const stats = [
    { labelKey: "public.careers.stats.founded", fallback: "Founded", value: "2024" },
    { labelKey: "public.careers.stats.teamSize", fallback: "Team Size", value: "1" },
    { labelKey: "public.careers.stats.funding", fallback: "Funding", value: "Bootstrapped" },
    { labelKey: "public.careers.stats.location", fallback: "Location", value: "Turkey" },
];

const benefits = [
    {
        icon: Globe,
        key: "remoteFirst",
        colSpan: "md:col-span-2",
        bg: "bg-blue-500/10", text: "text-blue-600"
    },
    {
        icon: Heart,
        key: "fullHealth",
        colSpan: "md:col-span-1",
        bg: "bg-rose-500/10", text: "text-rose-600"
    },
    {
        icon: DollarSign,
        key: "topSalary",
        colSpan: "md:col-span-1",
        bg: "bg-emerald-500/10", text: "text-emerald-600"
    },
    {
        icon: Coffee,
        key: "balance",
        colSpan: "md:col-span-1",
        bg: "bg-amber-500/10", text: "text-amber-600"
    },
    {
        icon: Laptop,
        key: "setup",
        colSpan: "md:col-span-1",
        bg: "bg-violet-500/10", text: "text-violet-600"
    },
    {
        icon: Users,
        key: "retreats",
        colSpan: "md:col-span-2",
        bg: "bg-fuchsia-500/10", text: "text-fuchsia-600"
    },
];

// --- MAIN CONTENT ---

function CareersContent() {
    const { t } = useLanguage();
    const [positions, setPositions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");
    const { scrollYProgress } = useScroll();

    // Hero Animations
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    useEffect(() => {
        const fetchCareers = async () => {
            const { data } = await getPublicCareers();
            setPositions(data || []);
            setLoading(false);
        };
        fetchCareers();
    }, []);

    const departments = ["All", ...Array.from(new Set(positions.map(p => p.department)))];
    const filteredPositions = filter === "All" ? positions : positions.filter(p => p.department === filter);

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">
            <PublicNavbar />
            <ModernBackground />

            <main className="pt-32 pb-20 relative z-10">

                {/* HERO SECTION */}
                <motion.section
                    style={{ y: yHero, opacity: opacityHero }}
                    className="container mx-auto px-4 mb-24 text-center"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 mb-8 shadow-sm backdrop-blur-md"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300 tracking-wide uppercase text-[11px]">
                            {t("public.careers.badge") || "We are hiring"}
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-8 leading-[0.9]"
                    >
                        {t("public.careers.heroTitleLine1") || "Do the best work"} <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-400 animate-gradient-x drop-shadow-sm">
                            {t("public.careers.heroTitleHighlight") || "of your life."}
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed"
                    >
                        {t("public.careers.heroSubtitle") || "Join a team of obsessive builders, designers, and thinkers who are redefining how the world interacts with AI."}
                    </motion.p>

                    {/* Stats Bar - Floating Glass */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="inline-flex flex-wrap justify-center gap-8 md:gap-16 px-10 py-6 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/50 dark:border-white/10 rounded-[2rem] shadow-xl shadow-indigo-500/5"
                    >
                        {stats.map((stat) => (
                            <div key={stat.labelKey} className="text-center">
                                <div className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{stat.value}</div>
                                <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">{t(stat.labelKey) || stat.fallback}</div>
                            </div>
                        ))}
                    </motion.div>
                </motion.section>
{/* CULTURE / PHOTOS (White Card / Inset Border Layout) */}
<section className="container mx-auto px-4 mb-32">
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 h-[500px] md:h-[400px]">
        {[
            { 
                label: "Hackathon '24", 
                rotate: "-rotate-2", 
                icon: <Sparkles className="w-8 h-8 text-indigo-600" />,
                iconBg: "bg-indigo-50 border-indigo-100"
            },
            { 
                label: "Lisbon Retreat", 
                rotate: "rotate-2", 
                span: "md:col-span-2 lg:col-span-1",
                icon: <MapPin className="w-8 h-8 text-rose-600" />,
                iconBg: "bg-rose-50 border-rose-100"
            },
            { 
                label: "Office Life", 
                rotate: "-rotate-1", 
                span: "hidden lg:block",
                icon: <Coffee className="w-8 h-8 text-emerald-600" />,
                iconBg: "bg-emerald-50 border-emerald-100"
            },
        ].map((item, i) => (
            <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02, rotate: 0, y: -5 }}
                // DIŞ KUTU: Beyaz Arkaplan + Padding 5 (p-5)
                className={`relative rounded-[2.5rem] overflow-hidden group 
                    bg-white shadow-xl shadow-zinc-200/50 
                    p-2 
                    ${item.rotate} ${item.span} transition-all duration-300`}
            >
                {/* İÇ KUTU: Border burada (Kenarlardan içeride duruyor) */}
                <div className="w-full h-full rounded-[2rem] border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center p-6 transition-colors duration-300 group-hover:border-zinc-400 group-hover:bg-zinc-50/50">
                    
                    {/* ÖZEL İKON ALANI */}
                    <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-sm border ${item.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                        {item.icon}
                    </div>
                    
                    {/* YAZI */}
                    <h3 className="text-2xl font-bold text-zinc-800 tracking-tight group-hover:text-black">
                        {t(`public.careers.culture.${i}.title`) || item.label}
                    </h3>
                    
                    {/* Alt dekoratif minik yazı (Opsiyonel) */}
                    <span className="text-xs font-medium text-zinc-400 mt-2 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {t("public.careers.viewGallery") || "View Gallery"}
                    </span>
                </div>
            </motion.div>
        ))}
    </div>
</section>

                {/* PERKS BENTO GRID */}
                <section className="container mx-auto px-4 mb-32">
                    <div className="text-center mb-16">
                        <span className="text-indigo-500 font-bold tracking-widest uppercase text-xs mb-2 block">
                            {t("public.careers.perksBadge") || "Perks & Benefits"}
                        </span>
                        <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 dark:text-white">
                            {t("public.careers.perksTitle") || "Built for Builders"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-7xl mx-auto">
                        {benefits.map((b, i) => (
                            <div key={i} className={`${b.colSpan} h-full`}>
                                <SpotlightCard className="h-full p-8 flex flex-col justify-between group">
                                    <div>
                                        <div className={`w-12 h-12 rounded-2xl ${b.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                            <b.icon className={`w-6 h-6 ${b.text}`} />
                                        </div>
                                        <h3 className="text-xl font-bold mb-3 text-zinc-900 dark:text-white">{t(`public.careers.benefits.${b.key}.title`)}</h3>
                                        <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed font-medium">
                                            {t(`public.careers.benefits.${b.key}.desc`)}
                                        </p>
                                    </div>
                                </SpotlightCard>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FLOATING FILTER & JOBS */}
                <section id="openings" className="container mx-auto px-4 relative">
                    <div className="max-w-5xl mx-auto">

                        {/* Sticky Filter Bar */}
                        <div className="sticky top-24 z-30 mb-12">
                            <div className="p-2 rounded-[2rem] bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200/50 dark:border-white/10 shadow-xl shadow-zinc-200/20 dark:shadow-black/20 flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="px-4 py-2 font-bold text-zinc-900 dark:text-white">
                                    {t("public.careers.openRoles")}
                                </div>
                                <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-1 w-full md:w-auto p-1">
                                    {departments.map(dept => (
                                        <button
                                            key={dept}
                                            onClick={() => setFilter(dept)}
                                            className={`px-5 py-2.5 rounded-[1.5rem] text-sm font-bold transition-all whitespace-nowrap ${filter === dept
                                                    ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md"
                                                    : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:text-zinc-400"
                                                }`}
                                        >
                                            {dept === "All" ? t("public.careers.allDepartments") || "All" : dept}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 min-h-[400px]">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <div className="w-10 h-10 border-4 border-indigo-100 dark:border-zinc-800 border-t-indigo-600 rounded-full animate-spin" />
                                    <p className="text-zinc-500 font-medium">{t("public.careers.fetching")}</p>
                                </div>
                            ) : filteredPositions.length === 0 ? (
                                <div className="text-center py-24 bg-zinc-50 dark:bg-zinc-900/30 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 border-dashed">
                                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search className="w-8 h-8 text-zinc-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{t("public.careers.noRolesTitle")}</h3>
                                    <p className="text-zinc-500 max-w-md mx-auto mb-8">
                                        {t("public.careers.noRolesDesc")}
                                    </p>
                                    <Button variant="outline" className="rounded-full border-zinc-300 dark:border-zinc-700">{t("public.careers.joinTalentNetwork")}</Button>
                                </div>
                            ) : (
                                filteredPositions.map((job, i) => (
                                    <motion.div
                                        key={job.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <Link href={`/careers/${job.id}`}>
                                            <SpotlightCard className="group p-0">
                                                <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                                    <div>
                                                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                            {job.title}
                                                        </h3>
                                                        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-zinc-500">
                                                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                                                                <Briefcase className="w-3.5 h-3.5" /> {job.department}
                                                            </span>
                                                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                                                                <MapPin className="w-3.5 h-3.5" /> {job.location}
                                                            </span>
                                                            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                                                                <Clock className="w-3.5 h-3.5" /> {job.type}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                                                        {t("public.careers.applyNow")} <ArrowRight className="w-4 h-4" />
                                                    </div>
                                                </div>
                                            </SpotlightCard>
                                        </Link>
                                    </motion.div>
                                ))
                            )}
                        </div>

                        {/* General Application CTA */}
                        <div className="mt-20">
                            <SpotlightCard className="p-12 text-center bg-white dark:bg-zinc-900 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 dark:bg-indigo-400/10 rounded-full blur-[80px]" />
                                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 dark:bg-purple-400/10 rounded-full blur-[80px]" />

                                <div className="relative z-10">
                                    <Star className="w-12 h-12 mx-auto mb-6 text-indigo-400 dark:text-indigo-600 fill-indigo-400/20" />
                                    <h3 className="text-3xl font-bold mb-4">{t("public.careers.dontSeeRole")}</h3>
                                    <p className="text-lg opacity-80 mb-8 max-w-xl mx-auto">
                                        {t("public.careers.exceptionalPeople")}
                                    </p>
                                    <a href="mailto:careers@twinly.me" className="inline-flex items-center justify-center h-14 px-8 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-lg hover:scale-105 transition-transform shadow-xl ring-1 ring-zinc-100 dark:ring-zinc-800">
                                        {t("public.careers.emailResume")}
                                    </a>
                                </div>
                            </SpotlightCard>
                        </div>

                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default function CareersPage() {
    return (
        <LanguageProvider>
            <CareersContent />
        </LanguageProvider>
    );
}
