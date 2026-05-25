"use client";

import { useRef, useState } from "react";
import {
    Sparkles, Zap, Globe, Users, MessageCircle,
    Cpu, Fingerprint, MoveRight, Activity, Lock, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicNavbar } from "@/components/PublicNavbar";
import { Footer } from "@/components/Footer";
import { useLanguage, LanguageProvider } from "@/components/LanguageProvider";
import { motion, useScroll, useTransform } from "framer-motion";

// --- UTILS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

// --- COMPONENTS ---

// 1. Modern Dinamik Arkaplan
function ModernBackground() {
    return (
        <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-zinc-50/50 dark:bg-[#050505] transition-colors duration-500">
            {/* Çok ince, zarif grid */}
            <div
                className="absolute inset-0 opacity-[0.3] dark:opacity-[0.15]"
                style={{
                    backgroundImage: `linear-gradient(to right, #8882 1px, transparent 1px), linear-gradient(to bottom, #8882 1px, transparent 1px)`,
                    backgroundSize: '6rem 6rem',
                    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, #000, transparent)'
                }}
            />
            {/* Aurora Işıklar */}
            <div className="absolute top-[-20%] left-[-10%] w-[50rem] h-[50rem] rounded-full bg-indigo-200/30 dark:bg-indigo-900/20 blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-[-10%] right-[-5%] w-[40rem] h-[40rem] rounded-full bg-pink-200/30 dark:bg-purple-900/20 blur-[120px] animate-pulse-slow delay-1000" />
        </div>
    );
}

// 2. Rounded Spotlight Card
function SpotlightCard({ children, className = "", noPadding = false }: { children: React.ReactNode, className?: string, noPadding?: boolean }) {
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
                "relative overflow-hidden rounded-[2.5rem] transition-all duration-300 group border",
                // Light mode styles: Daha aydınlık cam efekti
                "bg-white/70 border-white/40 shadow-sm hover:shadow-md backdrop-blur-xl",
                // Dark mode styles: Daha koyu, sofistike cam
                "dark:bg-zinc-900/40 dark:border-white/10 dark:shadow-none hover:dark:border-white/20",
                !noPadding && "p-8 md:p-10",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-500 mix-blend-soft-light dark:mix-blend-normal"
                style={{
                    opacity,
                    background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, var(--spotlight-color), transparent 40%)`,
                }}
            />
            <style jsx>{`
                div { --spotlight-color: rgba(99, 102, 241, 0.2); }
                :global(.dark) div { --spotlight-color: rgba(255, 255, 255, 0.08); }
            `}</style>
            <div className="relative h-full z-10">{children}</div>
        </div>
    );
}

// --- DATA ---
const stats = [
    { value: "2,000+", labelKey: "public.aboutPage.stats.activeUsers", fallback: "Active Users", icon: Users },
    { value: "50K+", labelKey: "public.aboutPage.stats.conversations", fallback: "Conversations", icon: MessageCircle },
    { value: "99.9%", labelKey: "public.aboutPage.stats.uptime", fallback: "Uptime", icon: Zap },
    { value: "12", labelKey: "public.aboutPage.stats.countries", fallback: "Countries", icon: Globe },
];

const values = [
    {
        titleKey: "public.aboutPage.values.innovation.title",
        titleFallback: "Innovation",
        descKey: "public.aboutPage.values.innovation.desc",
        descFallback: "Pushing boundaries with neural architecture search.",
        icon: Cpu,
        gradient: "from-blue-500/20 to-cyan-500/20",
        iconColor: "text-blue-500 dark:text-blue-400"
    },
    {
        titleKey: "public.aboutPage.values.privacyFirst.title",
        titleFallback: "Privacy First",
        descKey: "public.aboutPage.values.privacyFirst.desc",
        descFallback: "End-to-end encryption. Your data is yours alone.",
        icon: Lock,
        gradient: "from-emerald-500/20 to-green-500/20",
        iconColor: "text-emerald-500 dark:text-emerald-400"
    },
    {
        titleKey: "public.aboutPage.values.simplicity.title",
        titleFallback: "Simplicity",
        descKey: "public.aboutPage.values.simplicity.desc",
        descFallback: "Complex AI tailored into a single intuitive interface.",
        icon: Target,
        gradient: "from-orange-500/20 to-amber-500/20",
        iconColor: "text-orange-500 dark:text-orange-400"
    },
    {
        titleKey: "public.aboutPage.values.identity.title",
        titleFallback: "Identity",
        descKey: "public.aboutPage.values.identity.desc",
        descFallback: "Digital twins that actually sound and feel like you.",
        icon: Fingerprint,
        gradient: "from-purple-500/20 to-pink-500/20",
        iconColor: "text-purple-500 dark:text-purple-400"
    },
];

// --- MAIN CONTENT ---

function AboutContent() {
    const { t } = useLanguage();
    const { scrollYProgress } = useScroll();
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30 transition-colors duration-500 bg-zinc-50/50 dark:bg-[#050505]">
            <PublicNavbar />
            <ModernBackground />

            <main className="relative pt-36 pb-20 overflow-hidden">

                {/* HERO SECTION */}
                <section className="container mx-auto px-4 mb-24 md:mb-32 relative z-10">
                    <motion.div
                        style={{ y: yHero, opacity: opacityHero }}
                        className="max-w-5xl mx-auto text-center space-y-8"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.5, type: "spring" }}
                            className="inline-flex items-center pl-2 pr-4 py-1.5 rounded-full bg-white/60 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 text-sm font-medium text-zinc-600 dark:text-zinc-300 backdrop-blur-md shadow-sm group cursor-default hover:border-indigo-500/30 transition-colors"
                        >
                            {/* Modern Rounded Icon Container */}
                            <div className="w-8 h-8 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center mr-2 group-hover:scale-105 transition-transform">
                                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 fill-indigo-500/10" />
                            </div>
                            <span>{t("public.aboutPage.hero.badge") || "Introducing Twinly Intelligence v2.0"}</span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-6xl md:text-8xl font-bold tracking-tight leading-[1.05]"
                        >
                            {t("public.aboutPage.hero.titleLine1") || "Refining the"}<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 animate-gradient-x">
                                {t("public.aboutPage.hero.titleHighlight") || "Digital Self."}
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed font-medium"
                        >
                            {t("public.aboutPage.hero.subtitle") || "We build the operating system for your identity. Silent, powerful, and uniquely yours."}
                        </motion.p>
                    </motion.div>
                </section>

                {/* BENTO GRID STATS & MISSION */}
                <section className="container mx-auto px-4 mb-32 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">

                        {/* Main Mission Card (SOL BÜYÜK KART) */}
                        <SpotlightCard className="lg:col-span-2 min-h-[450px] flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-zinc-900/60 dark:to-zinc-900/60 border-indigo-100/50 dark:border-indigo-900/20">
                            {/* Dekoratif Arka Plan Işığı */}
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-soft-light pointer-events-none -mr-32 -mt-32 animate-pulse-slow" />

                            <div className="relative z-10">
                                {/* Modern Rounded Icon Container */}
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-white to-zinc-100 dark:from-white/10 dark:to-white/5 shadow-[0_4px_20px_-12px_rgba(99,102,241,0.3)] flex items-center justify-center mb-8 border border-white/50 dark:border-white/10 backdrop-blur-xl group-hover:scale-110 transition-transform duration-500 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <Activity className="w-8 h-8 text-indigo-600 dark:text-indigo-400 relative z-10" />
                                </div>
                                <h3 className="text-3xl md:text-5xl font-bold tracking-tight mb-6 text-zinc-900 dark:text-white">
                                    {t("public.aboutPage.mission.title") || "Democratizing Intelligence"}
                                </h3>
                                <p className="text-zinc-700 dark:text-zinc-300 text-lg leading-relaxed max-w-lg font-medium">
                                    {t("public.aboutPage.mission.desc") || "Twinly wasn't built to replace you. It was built to extend you. We use advanced LLMs to create a secure digital twin that handles your digital presence."}
                                </p>
                            </div>

                            {/* Trusted Users Section */}
                            <div className="mt-12 relative z-10">
                                <div className="pl-2 pr-5 py-2 rounded-full bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 backdrop-blur-md flex flex-wrap items-center gap-3 w-fit shadow-sm">
                                    <div className="flex -space-x-2 rtl:space-x-reverse">
                                        {[
                                            { color: "bg-gradient-to-br from-blue-400 to-blue-600", label: "JD" },
                                            { color: "bg-gradient-to-br from-purple-400 to-purple-600", label: "AS" },
                                            { color: "bg-gradient-to-br from-pink-400 to-pink-600", label: "MK" }
                                        ].map((user, i) => (
                                            <div key={i} className={`w-9 h-9 rounded-full border-[3px] border-white dark:border-zinc-900 ${user.color} flex items-center justify-center text-[11px] font-bold text-white shadow-sm`}>
                                                {user.label}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
                                        {t("public.aboutPage.mission.trustedByPrefix") || "Trusted by"}{" "}
                                        <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">2,000+</span>{" "}
                                        {t("public.aboutPage.mission.trustedBySuffix") || "professionals"}
                                    </div>
                                </div>
                            </div>
                        </SpotlightCard>

                        {/* Stat Cards (SAĞ KÜÇÜK KARTLAR) */}
                        <div className="grid grid-cols-2 gap-4 lg:gap-6 lg:col-span-1 h-full">
                            {stats.map((stat, i) => (
                                <SpotlightCard
                                    key={i}
                                    noPadding
                                    className="p-6 flex flex-col justify-between h-full min-h-[180px] bg-white/50 dark:bg-zinc-900/50 hover:bg-white/80 dark:hover:bg-zinc-900/80 transition-colors"
                                >
                                    {/* Üst Kısım: Modern Rounded İkon */}
                                    <div className="flex justify-start relative z-10">
                                        <div className="w-14 h-14 rounded-[1.2rem] bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-white/10 dark:to-white/5 border border-zinc-200/50 dark:border-white/10 flex items-center justify-center group-hover:from-indigo-500/10 group-hover:to-purple-500/10 transition-all duration-500 shadow-sm relative overflow-hidden">
                                            <stat.icon className="w-7 h-7 text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors duration-500" />
                                        </div>
                                    </div>

                                    {/* Alt Kısım: Veriler (Sola Hizalı) */}
                                    <div className="text-left mt-6 relative z-10">
                                        <span className="block text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-none mb-2">
                                            {stat.value}
                                        </span>
                                        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest">
                                            {t(stat.labelKey) || stat.fallback}
                                        </span>
                                    </div>
                                </SpotlightCard>
                            ))}
                        </div>
                    </div>
                </section>

                {/* VALUES / PRINCIPLES */}
                <section className="container mx-auto px-4 mb-32 relative z-10">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-16">
                            <span className="inline-block py-1 px-3 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold tracking-wider uppercase text-xs mb-4">
                                {t("public.aboutPage.values.badge") || "Our DNA"}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                                {t("public.aboutPage.values.title") || "Core Principles"}
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {values.map((item, i) => (
                                <SpotlightCard key={i} className="group hover:-translate-y-2 transition-all duration-300 bg-white/60 dark:bg-zinc-900/40 relative overflow-visible">
                                    {/* Modern Rounded Icon Container - Tam Daire */}
                                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 border border-white/40 dark:border-white/5 shadow-sm relative`}>
                                        {/* Arkasındaki hafif parlama */}
                                        <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${item.gradient} blur-xl opacity-40 group-hover:opacity-70 transition-opacity`} />
                                        <item.icon className={`w-7 h-7 ${item.iconColor} relative z-10`} />
                                    </div>
                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{t(item.titleKey) || item.titleFallback}</h3>
                                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">{t(item.descKey) || item.descFallback}</p>
                                </SpotlightCard>
                            ))}
                        </div>
                    </div>
                </section>

                {/* TIMELINE - REDESIGNED */}
                <section className="container mx-auto px-4 mb-40 relative z-10 overflow-hidden">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-20 space-y-4">
                            <span className="inline-block py-1 px-3 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold tracking-wider uppercase text-xs">
                                {t("public.aboutPage.timeline.badge") || "Execution"}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                                {t("public.aboutPage.timeline.title") || "The Trajectory"}
                            </h2>
                        </div>

                        <div className="relative">
                            {/* Ana Dikey Çizgi (Arka Plan) */}
                            <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-zinc-200 dark:bg-zinc-800 -translate-x-1/2 rounded-full hidden md:block" />

                            {/* Hareketli Scroll Çizgisi */}
                            <motion.div
                                style={{ height: scrollYProgress, transformOrigin: "top" }}
                                className="absolute left-1/2 top-0 w-[2px] bg-gradient-to-bottom from-indigo-500 to-purple-600 -translate-x-1/2 rounded-full hidden md:block z-20 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                            />

                            <div className="space-y-12 md:space-y-0 relative">
                                {[
                                    { year: "2025", titleKey: "public.aboutPage.timeline.2025.title", titleFallback: "İlham", descKey: "public.aboutPage.timeline.2025.desc", descFallback: "Aralık 2025: Vizyonun şekillenmesi." },
                                    { year: "2026", titleKey: "public.aboutPage.timeline.2026.title", titleFallback: "Planlama", descKey: "public.aboutPage.timeline.2026.desc", descFallback: "Ocak 2026: Altyapı ve strateji tamamlama." },
                                    { year: "2026", titleKey: "public.aboutPage.timeline.2026_2.title", titleFallback: "Lansman", descKey: "public.aboutPage.timeline.2026_2.desc", descFallback: "Mayıs 2026: Büyük sunum ve açılış." }
                                ].map((item, i) => (
                                    <div key={i} className={cn("relative flex flex-col md:flex-row items-center justify-between md:mb-24", i % 2 === 0 ? "md:flex-row-reverse" : "")}>

                                        {/* Mobile Line */}
                                        <div className="absolute left-6 top-0 bottom-0 w-px bg-zinc-200 dark:bg-zinc-800 md:hidden" />

                                        {/* Marker Point */}
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            whileInView={{ scale: 1, opacity: 1 }}
                                            viewport={{ once: true, margin: "-100px" }}
                                            transition={{ duration: 0.5, delay: i * 0.1 }}
                                            className="absolute left-[24px] md:left-1/2 top-4 md:top-1/2 w-6 h-6 rounded-full bg-white dark:bg-zinc-900 border-[3px] border-zinc-200 dark:border-zinc-800 -translate-x-1/2 md:-translate-y-1/2 z-30 flex items-center justify-center hover:border-indigo-500 transition-colors shadow-lg"
                                        >
                                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                                        </motion.div>

                                        {/* Content Card */}
                                        <motion.div
                                            initial={{ opacity: 0, x: i % 2 === 0 ? 50 : -50, filter: "blur(10px)" }}
                                            whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                                            viewport={{ once: true, margin: "-100px" }}
                                            transition={{ duration: 0.7, delay: i * 0.2, type: "spring" }}
                                            className="w-full md:w-[45%] pl-16 md:pl-0 mt-2 md:mt-0"
                                        >
                                            <div className="group relative p-8 md:p-10 rounded-[3rem] bg-white/60 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 hover:-translate-y-2">
                                                {/* Decorative background glow */}
                                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-[3rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                                <div className="relative z-10">
                                                    <div className="inline-flex items-center gap-2 mb-4">
                                                        <span className="text-4xl font-black text-indigo-600/20 dark:text-indigo-400/20 font-mono tracking-tighter">
                                                            {item.year}
                                                        </span>
                                                        <div className="h-px w-8 bg-indigo-500/30" />
                                                    </div>

                                                    <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                        {t(item.titleKey) || item.titleFallback}
                                                    </h3>
                                                    <p className="text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed font-medium">
                                                        {t(item.descKey) || item.descFallback}
                                                    </p>
                                                </div>

                                                {/* Card corner reflection */}
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[60px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        </motion.div>

                                        {/* Year Side Label (Hidden on small screens) */}
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            viewport={{ once: true }}
                                            className="hidden md:flex w-[45%] flex-col items-center justify-center pointer-events-none"
                                        >
                                            <span className="text-8xl font-black text-zinc-100 dark:text-white/[0.02] tracking-tighter select-none scale-110">
                                                {item.year}
                                            </span>
                                        </motion.div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA - MODERN GLOW STYLE */}
                <section className="container mx-auto px-4 relative z-20 mb-20">
                    <div className="max-w-5xl mx-auto relative group">
                        {/* Arkaplan Glow Efekti */}

                        {/* CTA Card */}
                        <div className="relative rounded-[3rem] bg-white/80 dark:bg-[#0A0A0A]/90 border border-white/60 dark:border-white/10 p-12 md:p-24 text-center overflow-hidden shadow-2xl dark:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl z-10">
                            {/* İnce üst ışık çizgisi */}
                            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 dark:via-white/30 to-transparent" />

                            <h2 className="text-3xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-8 leading-tight relative">
                                {t("public.aboutPage.cta.title") || "Ready to scale yourself?"}
                            </h2>
                            <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 mb-14 max-w-2xl mx-auto font-medium leading-relaxed">
                                {t("public.aboutPage.cta.subtitle") || "Join thousands of professionals reclaiming their time with Twinly's AI twin technology."}
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                <Button size="lg" className="h-16 px-12 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl shadow-xl hover:shadow-indigo-500/30 hover:scale-105 transition-all duration-300">
                                    {t("public.aboutPage.cta.button") || "Get Started Now"}
                                    <MoveRight className="w-6 h-6 ml-3" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

            </main>
            <Footer />
        </div>
    );
}

export function AboutClientPage() {
    return (
        <LanguageProvider>
            <AboutContent />
        </LanguageProvider>
    );
}

export default AboutClientPage;
