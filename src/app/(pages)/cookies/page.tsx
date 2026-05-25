"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    Cookie, Settings, BarChart, Target, Shield,
    ToggleLeft, ArrowLeft, Mail, CheckCircle, ArrowUp,
    Sparkles, Globe, Lock, Info, ExternalLink, Eye
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence, Variants } from "framer-motion";

function BackgroundGlow() {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] left-[20%] w-[700px] h-[700px] rounded-full blur-[120px] bg-amber-500/5 dark:bg-amber-500/10" />
            <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[100px] bg-indigo-500/5 dark:bg-indigo-500/10" />
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150" />
        </div>
    );
}

function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 z-50 origin-left"
            style={{ scaleX } as any}
        />
    );
}

function CookiesContent() {
    const { t } = useLanguage();

    const cookieTypes = [
        {
            id: "essential",
            name: t("public.cookies.types.essential.name") || "Essential Cookies",
            icon: Shield,
            required: true,
            description: t("public.cookies.types.essential.desc") || "These cookies are necessary for the website to function and cannot be switched off.",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-100 dark:bg-emerald-900/20",
            border: "border-emerald-200 dark:border-emerald-800",
            examples: [
                { name: "session_id", purpose: "Maintains your login session", duration: "Session" },
                { name: "csrf_token", purpose: "Protects against cross-site request forgery", duration: "Session" },
                { name: "cookie_consent", purpose: "Remembers your cookie preferences", duration: "1 year" },
            ]
        },
        {
            id: "functional",
            name: t("public.cookies.types.functional.name") || "Functional Cookies",
            icon: Settings,
            required: false,
            description: t("public.cookies.types.functional.desc") || "These cookies enable enhanced functionality and personalization, such as remembering your language preference or theme settings.",
            color: "text-indigo-600 dark:text-indigo-400",
            bg: "bg-indigo-100 dark:bg-indigo-900/20",
            border: "border-indigo-200 dark:border-indigo-800",
            examples: [
                { name: "locale", purpose: "Remembers your language preference", duration: "1 year" },
                { name: "theme", purpose: "Stores your dark/light mode preference", duration: "1 year" },
                { name: "timezone", purpose: "Adjusts times to your local timezone", duration: "1 year" },
            ]
        },
        {
            id: "analytics",
            name: t("public.cookies.types.analytics.name") || "Analytics Cookies",
            icon: BarChart,
            required: false,
            description: t("public.cookies.types.analytics.desc") || "These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.",
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/20",
            border: "border-blue-200 dark:border-blue-800",
            examples: [
                { name: "_ga", purpose: "Google Analytics - distinguishes users", duration: "2 years" },
                { name: "_gid", purpose: "Google Analytics - distinguishes users", duration: "24 hours" },
                { name: "ph_*", purpose: "PostHog analytics - usage patterns", duration: "1 year" },
            ]
        },
        {
            id: "marketing",
            name: t("public.cookies.types.marketing.name") || "Marketing Cookies",
            icon: Target,
            required: false,
            description: t("public.cookies.types.marketing.desc") || "These cookies are used to track visitors across websites to display relevant advertisements.",
            color: "text-rose-600 dark:text-rose-400",
            bg: "bg-rose-100 dark:bg-rose-900/20",
            border: "border-rose-200 dark:border-rose-800",
            examples: [
                { name: "_fbp", purpose: "Facebook Pixel - tracks conversions", duration: "3 months" },
                { name: "_gcl_au", purpose: "Google Ads - conversion tracking", duration: "3 months" },
                { name: "li_sugr", purpose: "LinkedIn - advertising purposes", duration: "3 months" },
            ]
        }
    ];

    const managementMethods = [
        {
            title: t("public.cookies.management.browser.title") || "Browser Settings",
            description: t("public.cookies.management.browser.desc") || "Block or delete cookies directly through your browser's privacy settings.",
            icon: Globe,
            action: t("public.cookies.management.browser.action") || "View Guide"
        },
        {
            title: t("public.cookies.management.center.title") || "Preference Center",
            description: t("public.cookies.management.center.desc") || "Use our built-in tool to toggle specific cookie categories on or off.",
            icon: Settings,
            action: t("public.cookies.management.center.action") || "Manage"
        },
        {
            title: t("public.cookies.management.dnt.title") || "Do Not Track",
            description: t("public.cookies.management.dnt.desc") || "Enable 'Do Not Track' in your browser. We respect this signal automatically.",
            icon: Eye,
            action: t("public.cookies.management.dnt.action") || "Learn More"
        }
    ];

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
        <div className="min-h-screen bg-white dark:bg-[#020202] text-zinc-900 dark:text-zinc-100 selection:bg-amber-500/20 font-sans">
            <ScrollProgress />
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-32 pb-20">

                {/* HERO SECTION */}
                <motion.section
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-20 max-w-4xl"
                >
                    <motion.div variants={itemVariants} className="mb-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors group"
                        >
                            <div className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                            </div>
                            {t("public.cookies.backToHome") || "Back to Home"}
                        </Link>
                    </motion.div>

                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 mb-6 backdrop-blur-sm">
                        <Cookie className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">
                            {t("public.cookies.badge") || "Cookie Policy"}
                        </span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                        {t("public.cookies.title") || "Cookie Policy"}
                    </motion.h1>

                    <motion.div variants={itemVariants} className="flex flex-col md:flex-row gap-6 md:items-center text-zinc-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 pb-8">
                        <p className="text-lg leading-relaxed max-w-2xl">
                            {t("public.cookies.subtitle") || "We use cookies to improve your experience, analyze site traffic, and serve targeted advertisements. Transparency is our priority."}
                        </p>
                        <div className="flex-shrink-0 text-sm font-mono bg-zinc-100 dark:bg-zinc-900 px-3 py-1 rounded-md border border-zinc-200 dark:border-zinc-800">
                            {t("public.cookies.updated") || "Updated"}: Jan 2026
                        </div>
                    </motion.div>
                </motion.section>

                {/* INFO BOX */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-24 max-w-4xl"
                >
                    <motion.div variants={itemVariants} className="p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
                        <div className="relative z-10 flex gap-6">
                            <div className="hidden md:flex shrink-0 w-12 h-12 rounded-xl bg-white dark:bg-zinc-800 items-center justify-center shadow-sm">
                                <Info className="w-6 h-6 text-zinc-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold mb-3">{t("public.cookies.whatAreCookies") || "What are cookies?"}</h2>
                                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                    {t("public.cookies.whatAreCookiesDesc") || "Cookies are small text files that are stored on your device when you visit a website."}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.section>

                {/* COOKIE TYPES GRID */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-24 max-w-4xl"
                >
                    <div className="flex items-center gap-3 mb-10">
                        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                        <span className="text-sm font-bold uppercase tracking-wider text-zinc-400">{t("public.cookies.cookieCategories") || "Cookie Categories"}</span>
                        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                    </div>

                    <div className="space-y-8">
                        {cookieTypes.map((type) => {
                            const Icon = type.icon;
                            return (
                                <motion.div
                                    key={type.id}
                                    variants={itemVariants}
                                    className="group relative"
                                >
                                    <div className="relative p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all duration-300">

                                        <div className="flex flex-col md:flex-row gap-6 md:gap-8 mb-8">
                                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner ${type.bg} ${type.color}`}>
                                                <Icon className="w-8 h-8" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                                                    <h3 className="text-2xl font-bold">{type.name}</h3>
                                                    {type.required ? (
                                                        <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-1.5">
                                                            <Lock className="w-3 h-3" /> {t("public.cookies.mandatory") || "Mandatory"}
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider border border-zinc-200 dark:border-zinc-700">
                                                            {t("public.cookies.optional") || "Optional"}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-base">
                                                    {type.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-zinc-50/50 dark:bg-black/40 rounded-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden">
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm text-left">
                                                    <thead>
                                                        <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-800/50">
                                                            <th className="py-3 px-6 font-semibold text-zinc-900 dark:text-zinc-200">{t("public.cookies.table.cookieName") || "Cookie Name"}</th>
                                                            <th className="py-3 px-6 font-semibold text-zinc-900 dark:text-zinc-200">{t("public.cookies.table.purpose") || "Purpose"}</th>
                                                            <th className="py-3 px-6 font-semibold text-zinc-900 dark:text-zinc-200 w-32">{t("public.cookies.table.duration") || "Duration"}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                                                        {type.examples.map((cookie, index) => (
                                                            <tr key={index} className="hover:bg-white dark:hover:bg-zinc-900/80 transition-colors">
                                                                <td className="py-4 px-6 font-mono text-xs font-medium text-indigo-600 dark:text-indigo-400">{cookie.name}</td>
                                                                <td className="py-4 px-6 text-zinc-600 dark:text-zinc-400">{cookie.purpose}</td>
                                                                <td className="py-4 px-6 text-zinc-500 whitespace-nowrap text-xs">{cookie.duration}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.section>

                {/* MANAGEMENT SECTION */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-24 max-w-4xl"
                >
                    <motion.div variants={itemVariants} className="bg-zinc-900 dark:bg-zinc-800 text-white rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600 rounded-full blur-[120px] opacity-20 pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 rounded-xl bg-white/10 backdrop-blur-md">
                                    <ToggleLeft className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">{t("public.cookies.management.title") || "Manage Preferences"}</h2>
                                    <p className="text-zinc-400">{t("public.cookies.management.subtitle") || "Control how we use your data"}</p>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                {managementMethods.map((method, index) => {
                                    const Icon = method.icon;
                                    return (
                                        <div key={index} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group cursor-pointer">
                                            <Icon className="w-6 h-6 mb-4 text-zinc-400 group-hover:text-white transition-colors" />
                                            <h3 className="font-bold mb-2">{method.title}</h3>
                                            <p className="text-sm text-zinc-400 mb-4 leading-relaxed h-16">{method.description}</p>
                                            <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-400 group-hover:text-indigo-300">
                                                {method.action} <ExternalLink className="w-3 h-3" />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </motion.div>
                </motion.section>

                {/* CONTACT FOOTER */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 max-w-4xl"
                >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                                <Mail className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-zinc-900 dark:text-white">{t("public.privacy.questionsTitle") || "Questions about privacy?"}</h3>
                                <p className="text-sm text-zinc-500">{t("public.privacy.questionsDesc") || "Our Data Protection Officer is here to help."}</p>
                            </div>
                        </div>
                        <a href="mailto:privacy@twinly.inc" className="px-6 py-2.5 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors text-sm">
                            {t("public.gdpr.contactDPO") || "Contact DPO"}
                        </a>
                    </div>
                </motion.section>

            </main>
            <Footer />
        </div>
    );
}

export default function CookiesPage() {
    return (
        <LanguageProvider>
            <CookiesContent />
        </LanguageProvider>
    );
}
