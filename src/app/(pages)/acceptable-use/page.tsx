"use client";

import Link from "next/link";
import { useState, useRef, useMemo } from "react";
import {
    Shield, Ban, AlertTriangle, CheckCircle2, XCircle,
    Scale, Flag, ArrowLeft, Mail, Gavel, Globe, Lock
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useTransform } from "framer-motion";

// --- UTILS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

// --- COMPONENTS ---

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
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[60rem] h-[60rem] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px]" />
        </div>
    );
}

function SpotlightCard({ children, className = "", variant = "neutral" }: { children: React.ReactNode, className?: string, variant?: "neutral" | "success" | "danger" }) {
    const divRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [opacity, setOpacity] = useState(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!divRef.current) return;
        const rect = divRef.current.getBoundingClientRect();
        setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    const getVariantColors = () => {
        switch (variant) {
            case "success": return "rgba(16, 185, 129, 0.15)";
            case "danger": return "rgba(244, 63, 94, 0.15)";
            default: return "rgba(99, 102, 241, 0.15)";
        }
    };

    return (
        <div
            ref={divRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setOpacity(1)}
            onMouseLeave={() => setOpacity(0)}
            className={cn(
                "relative overflow-hidden rounded-[2rem] transition-all duration-300 border backdrop-blur-md",
                variant === "neutral" && "bg-white/60 dark:bg-zinc-900/40 border-zinc-200/50 dark:border-white/10",
                variant === "success" && "bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100/50 dark:border-emerald-900/30",
                variant === "danger" && "bg-rose-50/50 dark:bg-rose-950/10 border-rose-100/50 dark:border-rose-900/30",
                className
            )}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300"
                style={{
                    opacity,
                    background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${getVariantColors()}, transparent 40%)`,
                }}
            />
            <div className="relative h-full z-10">{children}</div>
        </div>
    );
}

// --- MAIN CONTENT ---

function AcceptableUseContent() {
    const { t, tObj } = useLanguage();
    const { scrollYProgress } = useScroll();
    const yHero = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.5]);

    const acceptableUse = useMemo(() => [
        { title: t("public.acceptableUse.cards.personalBranding.title"), desc: t("public.acceptableUse.cards.personalBranding.desc"), icon: CheckCircle2 },
        { title: t("public.acceptableUse.cards.customerSupport.title"), desc: t("public.acceptableUse.cards.customerSupport.desc"), icon: Globe },
        { title: t("public.acceptableUse.cards.contentCreation.title"), desc: t("public.acceptableUse.cards.contentCreation.desc"), icon: Scale },
        { title: t("public.acceptableUse.cards.education.title"), desc: t("public.acceptableUse.cards.education.desc"), icon: Lock },
    ], [t]);

    const prohibitedActivities = useMemo(() => [
        {
            category: t("public.acceptableUse.prohibited.impersonation.category"),
            icon: Ban,
            color: "text-rose-500",
            items: (tObj("public.acceptableUse.prohibited.impersonation.items") as string[] | undefined) ?? []
        },
        {
            category: t("public.acceptableUse.prohibited.harmful.category"),
            icon: AlertTriangle,
            color: "text-orange-500",
            items: (tObj("public.acceptableUse.prohibited.harmful.items") as string[] | undefined) ?? []
        },
        {
            category: t("public.acceptableUse.prohibited.illegal.category"),
            icon: Scale,
            color: "text-purple-500",
            items: (tObj("public.acceptableUse.prohibited.illegal.items") as string[] | undefined) ?? []
        },
        {
            category: t("public.acceptableUse.prohibited.manipulation.category"),
            icon: XCircle,
            color: "text-zinc-500",
            items: (tObj("public.acceptableUse.prohibited.manipulation.items") as string[] | undefined) ?? []
        }
    ], [t]);

    const enforcementSteps = useMemo(() => [
        { title: t("public.acceptableUse.enforcement.steps.warning.title"), desc: t("public.acceptableUse.enforcement.steps.warning.desc") },
        { title: t("public.acceptableUse.enforcement.steps.restriction.title"), desc: t("public.acceptableUse.enforcement.steps.restriction.desc") },
        { title: t("public.acceptableUse.enforcement.steps.termination.title"), desc: t("public.acceptableUse.enforcement.steps.termination.desc") }
    ], [t]);

    return (
        <div className="min-h-screen text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">
            <PublicNavbar />
            <ModernBackground />

            <main className="relative pt-32 pb-20">

                {/* HERO SECTION */}
                <section className="container mx-auto px-4 mb-24 relative z-10">
                    <motion.div
                        style={{ y: yHero, opacity: opacityHero }}
                        className="max-w-4xl mx-auto text-center"
                    >
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-indigo-500 transition-colors mb-8 group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            {t("public.acceptableUse.backToHome")}
                        </Link>

                        <div className="flex justify-center mb-6">
                            <div className="p-3 rounded-2xl bg-indigo-100/50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800">
                                <Shield className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                            </div>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500">
                            {t("public.acceptableUse.title")}
                        </h1>
                        <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                            {t("public.acceptableUse.subtitle")}
                        </p>
                    </motion.div>
                </section>

                {/* Floating Navigation Pill */}
                <div className="sticky top-6 z-40 flex justify-center mb-16 px-4">
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-lg flex items-center gap-1 overflow-x-auto max-w-full"
                    >
                        {[
                            { id: "#acceptable", label: t("public.acceptableUse.nav.dos"), icon: CheckCircle2, color: "text-emerald-500" },
                            { id: "#prohibited", label: t("public.acceptableUse.nav.donts"), icon: Ban, color: "text-rose-500" },
                            { id: "#enforcement", label: t("public.acceptableUse.nav.enforcement"), icon: Gavel, color: "text-amber-500" },
                        ].map((item) => (
                            <a
                                key={item.id}
                                href={item.id}
                                className="px-4 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-2 text-sm font-medium whitespace-nowrap"
                            >
                                <item.icon className={`w-4 h-4 ${item.color}`} />
                                {item.label}
                            </a>
                        ))}
                    </motion.div>
                </div>

                <div className="container mx-auto px-4 space-y-32">

                    {/* SECTION 1: THE DO'S (Acceptable) */}
                    <section id="acceptable" className="scroll-mt-32 max-w-6xl mx-auto">
                        <div className="flex items-center gap-4 mb-10">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold text-sm">01</span>
                            <h2 className="text-3xl font-bold tracking-tight">{t("public.acceptableUse.sections.acceptable")}</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            {acceptableUse.map((use, idx) => (
                                <SpotlightCard key={idx} variant="success" className="p-8 group">
                                    <div className="flex items-start gap-6">
                                        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                            <use.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{use.title}</h3>
                                            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{use.desc}</p>
                                        </div>
                                    </div>
                                </SpotlightCard>
                            ))}
                        </div>
                    </section>

                    {/* SECTION 2: THE DON'TS (Prohibited) */}
                    <section id="prohibited" className="scroll-mt-32 max-w-6xl mx-auto">
                        <div className="flex items-center gap-4 mb-10">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 font-bold text-sm">02</span>
                            <h2 className="text-3xl font-bold tracking-tight">{t("public.acceptableUse.sections.prohibited")}</h2>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {prohibitedActivities.map((cat, idx) => (
                                <SpotlightCard key={idx} variant="danger" className="p-6 h-full flex flex-col">
                                    <div className={`w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6 ${cat.color}`}>
                                        <cat.icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-bold mb-4">{cat.category}</h3>
                                    <ul className="space-y-3 mt-auto">
                                        {cat.items.map((item, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                                <XCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </SpotlightCard>
                            ))}
                        </div>
                    </section>

                    {/* SECTION 3: ENFORCEMENT & REPORTING */}
                    <section id="enforcement" className="scroll-mt-32 max-w-4xl mx-auto">
                        <SpotlightCard className="p-0 overflow-hidden">
                            <div className="grid md:grid-cols-2">
                                {/* Left: Enforcement */}
                                <div className="p-10 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800">
                                    <div className="flex items-center gap-3 mb-6 text-amber-600 dark:text-amber-500">
                                        <Gavel className="w-6 h-6" />
                                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{t("public.acceptableUse.enforcement.title")}</h3>
                                    </div>
                                    <div className="space-y-6 relative pl-2">
                                        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-zinc-200 dark:bg-zinc-800" />

                                        {enforcementSteps.map((step, i) => (
                                            <div key={i} className="relative flex gap-4 items-center">
                                                <div className="w-10 h-10 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center z-10 text-xs font-bold text-zinc-500">
                                                    {i + 1}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-sm">{step.title}</div>
                                                    <div className="text-xs text-zinc-500">{step.desc}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Reporting */}
                                <div className="p-10 bg-zinc-50/50 dark:bg-zinc-900/20 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-3 mb-6 text-indigo-600 dark:text-indigo-400">
                                            <Flag className="w-6 h-6" />
                                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{t("public.acceptableUse.report.title")}</h3>
                                        </div>
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed">
                                            {t("public.acceptableUse.report.desc")}
                                        </p>
                                    </div>
                                    <a
                                        href="mailto:abuse@twinly.inc"
                                        className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-medium hover:opacity-90 transition-opacity"
                                    >
                                        <Mail className="w-4 h-4" />
                                        {t("public.acceptableUse.report.cta")}
                                    </a>
                                </div>
                            </div>
                        </SpotlightCard>
                    </section>
                </div>

            </main>
            <Footer />
        </div>
    );
}

export default function AcceptableUsePage() {
    return (
        <LanguageProvider>
            <AcceptableUseContent />
        </LanguageProvider>
    );
}
