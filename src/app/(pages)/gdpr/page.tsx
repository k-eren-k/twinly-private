"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
    Shield, Building2, ArrowLeft, Mail,
    AlertTriangle, ArrowUp, Lock,
    ExternalLink, Fingerprint, EyeOff, Trash2, Ban, Download,
    Scale, CheckCircle
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";

function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full bg-gradient-to-b from-blue-500/[0.03] to-transparent blur-3xl" />
        </div>
    );
}

function GDPRContent() {
    const { t, tObj } = useLanguage();
    const { scrollYProgress } = useScroll();
    const scalePath = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    const [showTopBtn, setShowTopBtn] = useState(false);

    useEffect(() => {
        const handleScroll = () => setShowTopBtn(window.scrollY > 400);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const userRights = useMemo(() => [
        {
            icon: EyeOff,
            title: t("public.gdpr.rightAccess"),
            article: "Article 15",
            color: "blue",
            description: t("public.gdpr.rightAccessDesc")
        },
        {
            icon: Fingerprint,
            title: t("public.gdpr.rightRectification"),
            article: "Article 16",
            color: "indigo",
            description: t("public.gdpr.rightRectificationDesc")
        },
        {
            icon: Trash2,
            title: t("public.gdpr.rightErasure"),
            article: "Article 17",
            color: "rose",
            description: t("public.gdpr.rightErasureDesc")
        },
        {
            icon: Ban,
            title: t("public.gdpr.rightRestriction"),
            article: "Article 18",
            color: "amber",
            description: t("public.gdpr.rightRestrictionDesc")
        },
        {
            icon: Download,
            title: t("public.gdpr.rightPortability"),
            article: "Article 20",
            color: "emerald",
            description: t("public.gdpr.rightPortabilityDesc")
        },
        {
            icon: Shield,
            title: t("public.gdpr.rightObjection"),
            article: "Article 21",
            color: "violet",
            description: t("public.gdpr.rightObjectionDesc")
        }
    ], [t]);

    const legalBases = useMemo(() => [
        {
            basis: t("public.gdpr.bases.contract.title"),
            article: "Article 6(1)(b)",
            description: t("public.gdpr.bases.contract.desc"),
            examples: (tObj("public.gdpr.bases.contract.ex") as string[] | undefined) ?? []
        },
        {
            basis: t("public.gdpr.bases.interests.title"),
            article: "Article 6(1)(f)",
            description: t("public.gdpr.bases.interests.desc"),
            examples: (tObj("public.gdpr.bases.interests.ex") as string[] | undefined) ?? []
        },
        {
            basis: t("public.gdpr.bases.legal.title"),
            article: "Article 6(1)(c)",
            description: t("public.gdpr.bases.legal.desc"),
            examples: (tObj("public.gdpr.bases.legal.ex") as string[] | undefined) ?? []
        }
    ], [t]);

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-24 container mx-auto px-4 max-w-6xl">

                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-24 text-center"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-8">
                        <Lock className="w-3.5 h-3.5" /> {t("public.gdpr.badge")}
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 leading-[0.9]">
                        {t("public.gdpr.title")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{t("public.gdpr.titleHighlight")}</span>
                    </h1>
                    <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                        {t("public.gdpr.subtitle")}
                    </p>
                    <div className="mt-10 flex items-center justify-center gap-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                        <span>{t("public.gdpr.version")} 2.1</span>
                        <div className="w-1 h-1 rounded-full bg-zinc-300" />
                        <span>{t("public.gdpr.effective")} Jan 2026</span>
                    </div>
                </motion.section>

                <div className="grid md:grid-cols-2 gap-6 mb-32">
                    <div className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-6 group hover:border-blue-500/50 transition-all">
                        <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-500/20 group-hover:scale-110 transition-transform">
                            <Building2 className="w-8 h-8" />
                        </div>
                        <div>
                            <div className="text-[10px] font-black text-zinc-400 uppercase mb-1">{t("public.gdpr.dataController")}</div>
                            <div className="text-xl font-bold">Twinly Digital Inc.</div>
                        </div>
                    </div>
                    <div className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-6 group hover:border-indigo-500/50 transition-all">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-[#0B0B0C] flex items-center justify-center shadow-xl shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                            <Mail className="w-8 h-8" />
                        </div>
                        <div>
                            <div className="text-[10px] font-black text-zinc-400 uppercase mb-1">{t("public.gdpr.contactDPO")}</div>
                            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">dpo@twinly.inc</div>
                        </div>
                    </div>
                </div>

                {/* --- RIGHTS BENTO GRID --- */}
                <section className="mb-32">
                    <div className="flex items-center justify-between mb-12">
                        <h2 className="text-3xl font-bold flex items-center gap-3">
                            <Scale className="w-8 h-8 text-blue-600" /> {t("public.gdpr.yourRights") || "User Rights"}
                        </h2>
                        <Link href="/privacy" className="text-sm font-bold text-zinc-400 hover:text-blue-600 flex items-center gap-2 transition-colors">
                            {t("public.gdpr.fullPolicy") || "Full Policy"} <ExternalLink className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {userRights.map((right, idx) => {
                            const Icon = right.icon;
                            return (
                                <motion.div
                                    key={right.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="group p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:shadow-2xl hover:shadow-blue-500/5 transition-all"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <h3 className="font-bold text-lg">{right.title}</h3>
                                        <span className="text-[10px] font-black font-mono text-blue-500">{right.article}</span>
                                    </div>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                        {right.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* --- LEGAL BASIS SECTION --- */}
                <section className="mb-32 p-12 md:p-20 rounded-[4rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5">
                        <Shield className="w-64 h-64" />
                    </div>

                    <div className="relative z-10 max-w-4xl mx-auto">
                        <h2 className="text-4xl font-bold mb-16 text-center">{t("public.gdpr.principles") || "Processing Principles"}</h2>
                        <div className="space-y-8">
                            {legalBases.map((basis) => (
                                <div key={basis.basis} className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                        <h3 className="text-xl font-bold">{basis.basis}</h3>
                                        <span className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-[10px] font-black uppercase tracking-wider border border-blue-100 dark:border-blue-900">{basis.article}</span>
                                    </div>
                                    <p className="text-zinc-500 mb-8">{basis.description}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {basis.examples.map(ex => (
                                            <span key={ex} className="px-4 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 text-[11px] font-bold text-zinc-500 flex items-center gap-2">
                                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> {ex}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* --- COMPLAINT WARNING --- */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="p-10 rounded-[2.5rem] bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 flex flex-col md:flex-row items-center gap-8"
                >
                    <div className="w-16 h-16 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-8 h-8" />
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-amber-900 dark:text-amber-200 mb-2">{t("public.gdpr.complaint.title") || "Right to Lodge a Complaint"}</h4>
                        <p className="text-sm text-amber-800/70 dark:text-amber-300/50 leading-relaxed">
                            {t("public.gdpr.complaint.desc") || "If you believe our processing of your personal data infringes GDPR, you have the right to lodge a complaint with a supervisory authority in the Member State of your habitual residence."}
                        </p>
                    </div>
                </motion.div>

            </main>

            {/* --- SCROLL TO TOP --- */}
            <AnimatePresence>
                {showTopBtn && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="fixed bottom-10 right-10 z-50 w-14 h-14 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center group transition-transform hover:scale-110 active:scale-95"
                    >
                        <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-100 dark:stroke-zinc-800 fill-none stroke-[4px]" />
                            <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-blue-600 fill-none stroke-[4px]" style={{ pathLength: scalePath }} />
                        </svg>
                        <ArrowUp className="w-5 h-5 text-zinc-500 group-hover:text-blue-600 transition-colors" />
                    </motion.button>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}

export default function GDPRPage() {
    return (
        <LanguageProvider>
            <GDPRContent />
        </LanguageProvider>
    );
}
