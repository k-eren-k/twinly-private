"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    FileText, Users, Shield, AlertTriangle, Ban,
    Gavel, Clock, Mail, ArrowLeft, ArrowUp,
    ScrollText, CreditCard, CheckCircle, Scale as BalanceIcon
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, AnimatePresence, useScroll, useSpring, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

function BackgroundGlow() {
    return (
        <div className="fixed top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-[100%] blur-[120px] bg-blue-500/5 dark:bg-blue-500/10" />
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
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
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800 hover:scale-110 transition-transform group"
                >
                    <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-200 dark:stroke-zinc-800 fill-none stroke-[3px]" />
                        <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-blue-600 fill-none stroke-[3px]" style={{ pathLength: scalePath }} />
                    </svg>
                    <ArrowUp className="w-5 h-5 text-zinc-600 dark:text-zinc-400 group-hover:text-blue-600 transition-colors" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}

function TermsContent() {
    const { t } = useLanguage();
    const [activeSection, setActiveSection] = useState("acceptance");

    const sections = [
        {
            id: "acceptance",
            icon: FileText,
            title: t("public.terms.sections.acceptance.title") || "Acceptance of Terms",
            summary: t("public.terms.sections.acceptance.summary") || "Your agreement to use our platform.",
            content: t("public.terms.sections.acceptance.content") || ""
        },
        {
            id: "account",
            icon: Users,
            title: t("public.terms.sections.account.title") || "Account Terms",
            summary: t("public.terms.sections.account.summary") || "Rules for creating and maintaining your account.",
            content: t("public.terms.sections.account.content") || ""
        },
        {
            id: "services",
            icon: Shield,
            title: t("public.terms.sections.services.title") || "Use of Services",
            summary: t("public.terms.sections.services.summary") || "Licenses, rights, and service levels.",
            content: t("public.terms.sections.services.content") || ""
        },
        {
            id: "prohibited",
            icon: Ban,
            title: t("public.terms.sections.prohibited.title") || "Prohibited Activities",
            summary: t("public.terms.sections.prohibited.summary") || "What you cannot do on our platform.",
            content: t("public.terms.sections.prohibited.content") || ""
        },
        {
            id: "ip",
            icon: BalanceIcon,
            title: t("public.terms.sections.ip.title") || "Intellectual Property",
            summary: t("public.terms.sections.ip.summary") || "Ownership of content and technology.",
            content: t("public.terms.sections.ip.content") || ""
        },
        {
            id: "payment",
            icon: CreditCard,
            title: t("public.terms.sections.payment.title") || "Payments & Subscriptions",
            summary: t("public.terms.sections.payment.summary") || "Billing terms and cancellation policies.",
            content: t("public.terms.sections.payment.content") || ""
        },
        {
            id: "termination",
            icon: AlertTriangle,
            title: t("public.terms.sections.termination.title") || "Termination",
            summary: t("public.terms.sections.termination.summary") || "Ending the agreement.",
            content: t("public.terms.sections.termination.content") || ""
        },
        {
            id: "liability",
            icon: Shield,
            title: t("public.terms.sections.liability.title") || "Limitation of Liability",
            summary: t("public.terms.sections.liability.summary") || "Our responsibility limits.",
            content: t("public.terms.sections.liability.content") || ""
        },
        {
            id: "governing",
            icon: Gavel,
            title: t("public.terms.sections.governing.title") || "Governing Law & Disputes",
            summary: t("public.terms.sections.governing.summary") || "Jurisdiction and arbitration.",
            content: t("public.terms.sections.governing.content") || ""
        }
    ];

    const quickLinks = sections.map(s => ({ id: s.id, label: s.title.split(' ')[0] }));

    useEffect(() => {
        const handleScroll = () => {
            const sectionElements = sections.map(s => ({
                id: s.id,
                element: document.getElementById(s.id)
            }));

            for (const section of sectionElements) {
                if (section.element) {
                    const rect = section.element.getBoundingClientRect();
                    if (rect.top <= 200 && rect.bottom >= 200) {
                        setActiveSection(section.id);
                        break;
                    }
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.1 }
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

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 overflow-x-hidden selection:bg-blue-100 dark:selection:bg-blue-900/30 font-sans">
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-32 pb-24 relative z-10">

                {/* --- HERO --- */}
                <motion.section
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="container mx-auto px-4 mb-16 max-w-4xl text-center"
                >
                    <motion.div variants={itemVariants} className="mb-8">
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-blue-600 transition-colors group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            {t("public.terms.backToHome") || "Return Home"}
                        </Link>
                    </motion.div>

                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 mb-8">
                        <ScrollText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wide">{t("public.terms.badge") || "Legal Agreement"}</span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-black mb-6 tracking-tight">
                        {t("public.terms.title") || "Terms of"} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{t("public.terms.titleHighlight") || "Service"}</span>
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-xl text-zinc-500 dark:text-zinc-400 leading-relaxed mb-8 max-w-2xl mx-auto">
                        {t("public.terms.subtitle") || "We believe in clarity. This document outlines the rules, rights, and responsibilities that govern your use of the Twinly platform."}
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex items-center justify-center gap-2 text-sm font-medium text-zinc-400">
                        <Clock className="w-4 h-4" />
                        <span>{t("public.terms.updated") || "Last Updated"}: January 15, 2026</span>
                    </motion.div>
                </motion.section>

                {/* --- STICKY NAV --- */}
                <div className="sticky top-24 z-40 mb-20 pointer-events-none">
                    <div className="container mx-auto px-4 flex justify-center">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="pointer-events-auto inline-flex p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/50 dark:shadow-black/50 overflow-x-auto max-w-[95vw] no-scrollbar"
                        >
                            {quickLinks.map((link) => (
                                <a
                                    key={link.id}
                                    href={`#${link.id}`}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className={cn(
                                        "px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all",
                                        activeSection === link.id
                                            ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    )}
                                >
                                    {link.label}
                                </a>
                            ))}
                        </motion.div>
                    </div>
                </div>

                {/* --- MAIN CONTENT --- */}
                <motion.div
                    initial="hidden" whileInView="visible" viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 max-w-4xl space-y-24"
                >
                    {sections.map((section, index) => {
                        const Icon = section.icon;
                        return (
                            <motion.section
                                key={section.id}
                                id={section.id}
                                variants={itemVariants}
                                className="scroll-mt-48"
                            >
                                <div className="flex items-start gap-6 mb-8">
                                    <div className="hidden md:flex w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center text-white shadow-lg shadow-blue-500/20 flex-shrink-0">
                                        <Icon className="w-7 h-7" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md border border-blue-100 dark:border-blue-800">
                                                {t("public.terms.sectionLabel") || "SECTION"} {index + 1}
                                            </span>
                                            <h2 className="text-3xl font-bold tracking-tight">{section.title}</h2>
                                        </div>
                                        <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                                            {section.summary}
                                        </p>
                                    </div>
                                </div>

                                <div className="md:pl-20">
                                    <div className="prose prose-lg prose-zinc dark:prose-invert max-w-none">
                                        {/* For the Services section, visualizing the AI flow is helpful 
                                           since it's a technical concept in a legal document. 
                                        */}
                                        {section.id === "services" && (
                                            <div className="mb-6 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">

                                            </div>
                                        )}

                                        {section.content.split('\n\n').map((paragraph: string, pIndex: number) => {
                                            // Handle bold headers (e.g. **Title**: Content)
                                            if (paragraph.trim().startsWith('**')) {
                                                const parts = paragraph.split('**:');
                                                if (parts.length > 1) {
                                                    const title = parts[0].replace(/\*\*/g, '');
                                                    const content = parts.slice(1).join('**:');
                                                    return (
                                                        <div key={pIndex} className="mb-6 p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/50">
                                                            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2 flex items-center gap-2 m-0">
                                                                <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                                                {title}
                                                            </h3>
                                                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed m-0 mt-2">
                                                                {content}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                            }

                                            // Handle lists
                                            if (paragraph.trim().startsWith('•')) {
                                                return (
                                                    <div key={pIndex} className="bg-blue-50/50 dark:bg-blue-900/10 rounded-3xl p-6 border border-blue-100 dark:border-blue-800/30">
                                                        <ul className="space-y-3 m-0 p-0 list-none">
                                                            {paragraph.split('\n').map((item, i) => (
                                                                <li key={i} className="flex items-start gap-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                                                                    {item.replace('• ', '')}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <p key={pIndex} className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                                                    {paragraph}
                                                </p>
                                            );
                                        })}
                                    </div>

                                    {/* Visual Diagram Insertion Points for Complex Sections */}
                                    {section.id === "governing" && (
                                        <div className="mt-8 p-8 rounded-[2rem] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center text-center">
                                            <div className="mb-4 p-3 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                                <BalanceIcon className="w-6 h-6" />
                                            </div>
                                            <p className="text-xs font-mono text-zinc-400 mb-2">


                                                [Image of dispute resolution process flow chart]

                                            </p>
                                            <p className="text-sm text-zinc-500 max-w-md">
                                                Visualizing the 60-day informal resolution period followed by binding arbitration.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </motion.section>
                        );
                    })}
                </motion.div>

                {/* --- CONTACT FOOTER --- */}
                <motion.section
                    initial="hidden" whileInView="visible" viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 max-w-4xl mt-32"
                >
                    <div className="relative p-10 md:p-16 rounded-[3rem] bg-zinc-900 text-white overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[150px] opacity-20 pointer-events-none" />

                        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl font-bold mb-6">{t("public.terms.questions.title") || "Legal Questions?"}</h2>
                                <p className="text-zinc-400 mb-8 leading-relaxed">
                                    {t("public.terms.questions.desc") || "Understanding terms can be complex. Our legal team is available to clarify any points regarding your rights."}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <a href="mailto:legal@twinly.me" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-lime-400 text-[#0B0B0C] font-bold hover:bg-lime-300 transition-colors">
                                        <Gavel className="w-4 h-4" />
                                        {t("public.terms.questions.contact") || "Contact Legal"}
                                    </a>
                                    <a href="mailto:support@twinly.me" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-colors border border-white/10">
                                        <Mail className="w-4 h-4" />
                                        {t("public.terms.questions.support") || "General Support"}
                                    </a>
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] backdrop-blur-md">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                                        <Shield className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold">Twinly Inc.</p>
                                        <p className="text-xs text-zinc-400 uppercase tracking-widest">{t("public.privacy.headquarters") || "Headquarters"}</p>
                                    </div>
                                </div>
                                <address className="not-italic text-sm text-zinc-300 space-y-1 pl-16">
                                    <p>Boğazkale, Çorum</p>
                                    <p>Türkiye</p>
                                </address>
                            </div>
                        </div>
                    </div>
                </motion.section>

            </main>

            <ScrollProgress />
            <Footer />
        </div>
    );
}

export default function TermsPage() {
    return (
        <LanguageProvider>
            <TermsContent />
        </LanguageProvider>
    );
}
