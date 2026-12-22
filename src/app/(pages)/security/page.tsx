"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    Shield, Lock, Server, Key, Eye, FileCheck, Bug,
    AlertTriangle, CheckCircle, ArrowLeft, ArrowUp,
    Activity, ExternalLink, ShieldCheck, Clock, Terminal,
    Fingerprint, Cpu, Network
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- DATA ---
const certifications = [
    { key: "soc2", icon: ShieldCheck },
    { key: "iso27001", icon: FileCheck },
    { key: "gdpr", icon: Shield },
    { key: "ccpa", icon: Lock },
];

const securityFeatures = [
    {
        id: "encryption",
        icon: Lock,
        key: "encryption",
        color: "emerald",
        diagramQuery: "",
        details: [
            {
                labelKey: "public.security.features.encryption.transitTitle",
                contentKey: "public.security.features.encryption.transitContent"
            },
            {
                labelKey: "public.security.features.encryption.restTitle",
                contentKey: "public.security.features.encryption.restContent"
            }
        ]
    },
    {
        id: "infrastructure",
        icon: Server,
        key: "infrastructure",
        color: "blue",
        diagramQuery: "",
        details: [
            {
                labelKey: "public.security.features.infrastructure.resilienceTitle",
                contentKey: "public.security.features.infrastructure.resilienceContent"
            },
            {
                labelKey: "public.security.features.infrastructure.defenseTitle",
                contentKey: "public.security.features.infrastructure.defenseContent"
            }
        ]
    },
    {
        id: "access",
        icon: Fingerprint,
        key: "access",
        color: "violet",
        diagramQuery: "",
        details: [
            {
                labelKey: "public.security.features.access.mfaTitle",
                contentKey: "public.security.features.access.mfaContent"
            },
            {
                labelKey: "public.security.features.access.privilegeTitle",
                contentKey: "public.security.features.access.privilegeContent"
            }
        ]
    }
];

// --- COMPONENTS ---

function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full bg-gradient-to-b from-emerald-500/[0.03] to-transparent blur-3xl" />
        </div>
    );
}

function SecurityContent() {
    const { t } = useLanguage();
    const { scrollYProgress } = useScroll();
    const scalePath = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const getColorClasses = (color: string) => {
        switch (color) {
            case "emerald": return "bg-emerald-500 text-white shadow-emerald-500/30";
            case "blue": return "bg-blue-500 text-white shadow-blue-500/30";
            case "violet": return "bg-violet-500 text-white shadow-violet-500/30";
            default: return "bg-zinc-500 text-white";
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans selection:bg-emerald-500/20">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-24">

                {/* --- HERO SECTION --- */}
                <section className="container mx-auto px-4 mb-24 max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row gap-12 items-start"
                    >
                        <div className="flex-1">
                            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-emerald-600 mb-8 transition-colors group">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                {t("public.security.backToHome")}
                            </Link>

                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 mb-8">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                                    {t("public.security.badge")}
                                </span>
                            </div>

                            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 leading-[0.9]">
                                {t("public.security.heroTitleLine1")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">{t("public.security.heroTitleHighlight")}</span>
                            </h1>

                            <p className="text-xl text-zinc-500 dark:text-zinc-400 leading-relaxed mb-10 max-w-xl">
                                {t("public.security.heroSubtitle")}
                            </p>

                            <div className="flex items-center gap-4">
                                <Link href="/signup">
                                    <button className="px-8 py-4 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20">
                                        {t("public.security.readWhitepaper")}
                                    </button>
                                </Link>
                                <button onClick={() => document.getElementById('bugbounty')?.scrollIntoView({ behavior: 'smooth' })} className="px-8 py-4 rounded-full border border-zinc-200 dark:border-zinc-800 font-bold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all">
                                    {t("public.security.reportVulnerability")}
                                </button>
                            </div>
                        </div>

                        {/* Live Status Card */}
                        <div className="w-full md:w-80 shrink-0">
                            <div className="p-6 rounded-[2rem] bg-zinc-50/80 dark:bg-zinc-900/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-xl">
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-xs font-bold uppercase text-zinc-400">System Status</span>
                                    <div className="flex items-center gap-2">
                                        <div className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                                        </div>
                                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Operational</span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { label: t("public.security.apiUptime"), val: "99.99%", icon: Activity },
                                        { label: t("public.security.avgLatency"), val: "24ms", icon: Network },
                                        { label: t("public.security.lastAudit"), val: "Jan 10", icon: FileCheck },
                                    ].map((stat, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-black border border-zinc-100 dark:border-zinc-800">
                                            <div className="flex items-center gap-3">
                                                <stat.icon className="w-4 h-4 text-zinc-400" />
                                                <span className="text-sm font-medium">{stat.label}</span>
                                            </div>
                                            <span className="text-sm font-bold font-mono">{stat.val}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* --- CERTIFICATIONS GRID --- */}
                <section className="container mx-auto px-4 mb-32 max-w-6xl">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {certifications.map((cert, idx) => {
                            const Icon = cert.icon;
                            return (
                                <motion.div
                                    key={cert.key}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="group p-6 rounded-[2rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/5 transition-all text-center"
                                >
                                    <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-zinc-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-lg mb-1">{t(`public.security.certifications.${cert.key}.name`)}</h3>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{t(`public.security.certifications.${cert.key}.desc`)}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* --- DEEP DIVE FEATURES --- */}
                <div className="container mx-auto px-4 max-w-5xl space-y-32">
                    {securityFeatures.map((section, idx) => {
                        const Icon = section.icon;
                        return (
                            <motion.section
                                key={section.id}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="scroll-mt-32"
                            >
                                <div className="flex items-center gap-4 mb-8">
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg", getColorClasses(section.color))}>
                                        <Icon className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black tracking-tight">{t(`public.security.features.${section.key}.title`)}</h2>
                                        <p className="text-zinc-500 font-medium mt-1">{t(`public.security.features.${section.key}.description`)}</p>
                                    </div>
                                </div>

                                <div className="grid lg:grid-cols-2 gap-12">
                                    <div className="space-y-6">
                                        {section.details.map((detail, i) => (
                                            <div key={i} className="p-8 rounded-[2rem] bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900 transition-colors">
                                                <h3 className="text-lg font-bold mb-3">{t(detail.labelKey)}</h3>
                                                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{t(detail.contentKey)}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Contextual Diagram / Illustration Area */}
                                    <div className="relative rounded-[2.5rem] bg-zinc-100 dark:bg-zinc-900 overflow-hidden border border-zinc-200 dark:border-zinc-800 flex items-center justify-center min-h-[300px]">
                                        {section.diagramQuery ? (
                                            <div className="w-full h-full p-8 flex flex-col items-center justify-center text-center">
                                                {/* In a real app, this would be the actual image component */}
                                                <span className="text-xs font-mono text-zinc-400 mb-2">[Diagram Visualization]</span>
                                                <p className="text-sm font-medium text-zinc-500">{section.diagramQuery}</p>
                                            </div>
                                        ) : (
                                            <div className="text-zinc-300 dark:text-zinc-700">
                                                <ShieldCheck className="w-24 h-24 opacity-20" />
                                            </div>
                                        )}
                                        {/* Decorative grid overlay */}
                                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px]" />
                                    </div>
                                </div>
                            </motion.section>
                        );
                    })}
                </div>

                {/* --- BUG BOUNTY TERMINAL --- */}
                <section id="bugbounty" className="mt-32 pt-20 border-t border-zinc-100 dark:border-zinc-900">
                    <div className="container mx-auto px-4 max-w-5xl">
                        <div className="relative p-10 md:p-16 rounded-[3rem] bg-[#0c0c0c] text-white overflow-hidden shadow-2xl border border-zinc-800">
                            {/* Matrix-like subtle glow */}
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/4" />

                            <div className="relative z-10 grid md:grid-cols-2 gap-16 items-center">
                                <div>
                                    <div className="flex items-center gap-3 mb-6 text-emerald-400 font-bold font-mono">
                                        <Terminal className="w-5 h-5" />
                                        <span className="uppercase tracking-widest text-xs">{t("public.security.bugBounty.badge")}</span>
                                    </div>
                                    <h2 className="text-3xl font-bold mb-6">{t("public.security.bugBounty.title")}</h2>
                                    <p className="text-zinc-400 mb-8 leading-relaxed">
                                        {t("public.security.bugBounty.desc")}
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <Link href="#" className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all flex items-center gap-2 group">
                                            <span>{t("public.security.bugBounty.readPolicy")}</span>
                                            <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                        <div className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 font-mono text-sm text-emerald-400">
                                            {t("public.security.bugBounty.securityTxt")}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-black/50 border border-white/10 p-8 rounded-2xl backdrop-blur-sm font-mono text-xs md:text-sm shadow-inner">
                                    <div className="flex gap-1.5 mb-4">
                                        <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                                    </div>
                                    <div className="space-y-3 text-zinc-400">
                                        <p><span className="text-emerald-500">➜</span> <span className="text-blue-400">~</span> gpg --fingerprint security@twinly.inc</p>
                                        <p className="pl-4 text-emerald-300/80 break-all">
                                            pub   4096R/928A 2026-01-15<br />
                                            Key fingerprint = 8823 1290 5582 1029 3847<br />
                                            uid   Twinly Security Team
                                        </p>
                                        <p><span className="text-emerald-500">➜</span> <span className="text-blue-400">~</span> _</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

            </main>

            {/* --- SCROLL TO TOP --- */}
            <AnimatePresence>
                {scrolled && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="fixed bottom-10 right-10 z-50 w-14 h-14 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center group hover:scale-110 transition-transform"
                    >
                        <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-100 dark:stroke-zinc-800 fill-none stroke-[4px]" />
                            <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-emerald-500 fill-none stroke-[4px]" style={{ pathLength: scalePath }} />
                        </svg>
                        <ArrowUp className="w-5 h-5 text-zinc-500 group-hover:text-emerald-600 transition-colors" />
                    </motion.button>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}

export default function SecurityPage() {
    return (
        <LanguageProvider>
            <SecurityContent />
        </LanguageProvider>
    );
}
