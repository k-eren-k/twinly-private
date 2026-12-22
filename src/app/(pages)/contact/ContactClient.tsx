"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    ArrowLeft, Mail, MessageCircle, MapPin, Phone,
    Clock, Send, Sparkles, ArrowUp, CheckCircle2,
    Globe, HelpCircle, Briefcase
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence, Variants } from "framer-motion";

// --- ANIMATION VARIANTS ---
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

// --- BACKGROUND GLOW ---
function BackgroundGlow() {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] right-[10%] w-[800px] h-[800px] rounded-full blur-[120px] bg-violet-500/5 dark:bg-violet-500/10 animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute bottom-[20%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[100px] bg-indigo-500/5 dark:bg-indigo-500/10" />
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150" />
        </div>
    );
}

// --- SCROLL PROGRESS ---
function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 z-50 origin-left"
            style={{ scaleX }}
        />
    );
}

function ContactContent() {
    const { t } = useLanguage();
    const [formSubmitted, setFormSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        subject: "general",
        message: ""
    });

    const contactMethods = [
        {
            icon: Mail,
            title: t("public.contact.emailTitle") || "Email Us",
            value: "hello@twinly.me",
            href: "mailto:hello@twinly.me",
            desc: t("public.contact.emailDesc") || "For general inquiries and support",
            color: "text-violet-600",
            bg: "bg-violet-100 dark:bg-violet-900/30"
        },
        {
            icon: MessageCircle,
            title: t("public.contact.liveChatTitle") || "Live Chat",
            value: "Start a conversation",
            href: "#",
            desc: t("public.contact.liveChatDesc") || "Available Mon-Fri, 9am-5pm EST",
            color: "text-emerald-600",
            bg: "bg-emerald-100 dark:bg-emerald-900/30"
        },
        {
            icon: Phone,
            title: t("public.contact.phoneTitle") || "Phone",
            value: "+90 (555) 000-0000",
            href: "tel:+905550000000",
            desc: t("public.contact.phoneDesc") || "Urgent matters & enterprise sales",
            color: "text-blue-600",
            bg: "bg-blue-100 dark:bg-blue-900/30"
        },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setFormSubmitted(true);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-violet-500/20 font-sans">
            <ScrollProgress />
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-32 pb-20">

                {/* HERO SECTION */}
                <motion.section
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-16 max-w-6xl"
                >
                    <motion.div variants={itemVariants} className="mb-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors group"
                        >
                            <div className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-violet-100 dark:group-hover:bg-violet-900/30 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                            </div>
                            {t("public.contact.backToHome") || "Back to Home"}
                        </Link>
                    </motion.div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <motion.div variants={itemVariants} className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800 mb-6">
                                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                <span className="text-sm font-medium text-violet-700 dark:text-violet-300">
                                    {t("public.contact.badge") || "We're here to help"}
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                                {t("public.contact.title") || "Let's start a"}{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400">
                                    {t("public.contact.titleHighlight") || "conversation"}
                                </span>
                            </h1>

                            <p className="text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                {t("public.contact.subtitle") || "Have questions about Twinly? Whether you're interested in a demo, pricing, or just want to say hello, we're ready to answer all your questions."}
                            </p>
                        </motion.div>

                        <motion.div variants={itemVariants} className="hidden md:block">
                            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 flex items-center justify-center rotate-12">
                                <MessageCircle className="w-10 h-10 text-violet-600 dark:text-violet-400" />
                            </div>
                        </motion.div>
                    </div>
                </motion.section>

                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={containerVariants}
                    className="container mx-auto px-4 max-w-6xl"
                >
                    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                        {/* LEFT COLUMN: Contact Form */}
                        <motion.div variants={itemVariants} className="lg:col-span-7">
                            <AnimatePresence mode="wait">
                                {formSubmitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-12 text-center shadow-2xl relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
                                        <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-8 animate-[bounce_1s_ease-out]">
                                            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <h3 className="text-3xl font-bold mb-4">{t("public.contact.messageSent") || "Message Sent!"}</h3>
                                        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8 max-w-sm mx-auto">
                                            {t("public.contact.messageSentDesc") || "Thanks for reaching out,"} {formData.firstName}. {t("public.contact.messageSentDesc2") || "We've received your message and will get back to you shortly."}
                                        </p>
                                        <button
                                            onClick={() => {
                                                setFormSubmitted(false);
                                                setFormData({ ...formData, message: "", subject: "general" });
                                            }}
                                            className="px-8 py-3 rounded-full bg-zinc-100 dark:bg-zinc-800 font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                                        >
                                            {t("public.contact.sendAnother") || "Send another message"}
                                        </button>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="form"
                                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-zinc-200/20 dark:shadow-black/20"
                                    >
                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="grid md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 pl-1">
                                                        {t("public.contact.firstName") || "First Name"}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={formData.firstName}
                                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                        className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium"
                                                        placeholder="Jane"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 pl-1">
                                                        {t("public.contact.lastName") || "Last Name"}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={formData.lastName}
                                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                        className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium"
                                                        placeholder="Doe"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 pl-1">
                                                    {t("public.contact.email") || "Email Address"}
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium"
                                                    placeholder="jane@company.com"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 pl-1">
                                                    {t("public.contact.subject") || "Topic"}
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        value={formData.subject}
                                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                        className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium appearance-none cursor-pointer"
                                                    >
                                                        <option value="general">General Inquiry</option>
                                                        <option value="sales">Sales & Enterprise</option>
                                                        <option value="support">Technical Support</option>
                                                        <option value="partnership">Partnerships</option>
                                                    </select>
                                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                                                        <HelpCircle className="w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 pl-1">
                                                    {t("public.contact.message") || "Message"}
                                                </label>
                                                <textarea
                                                    rows={5}
                                                    required
                                                    value={formData.message}
                                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                    className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium resize-none"
                                                    placeholder="Tell us how we can help..."
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full flex items-center justify-center gap-2 px-8 py-5 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:hover:scale-100 shadow-xl"
                                            >
                                                {isSubmitting ? (
                                                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <>
                                                        <Send className="w-5 h-5" />
                                                        {t("public.contact.sendMessage") || "Send Message"}
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* RIGHT COLUMN: Info & Location */}
                        <motion.div variants={itemVariants} className="lg:col-span-5 space-y-6">

                            {/* Contact Methods Stack */}
                            <div className="space-y-4">
                                {contactMethods.map((m) => {
                                    const Icon = m.icon;
                                    return (
                                        <a
                                            key={m.title}
                                            href={m.href}
                                            className="flex items-start gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-violet-500/30 hover:shadow-lg transition-all group"
                                        >
                                            <div className={`shrink-0 w-12 h-12 rounded-xl ${m.bg} flex items-center justify-center ${m.color}`}>
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                                    {m.title}
                                                </h3>
                                                <p className="text-zinc-900 dark:text-white font-medium mb-1">{m.value}</p>
                                                <p className="text-xs text-zinc-500">{m.desc}</p>
                                            </div>
                                        </a>
                                    );
                                })}
                            </div>

                            {/* Premium Office Card */}
                            <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-[#0A0A0A] text-white shadow-2xl isolate">
                                {/* Gradient Orb */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600 rounded-full blur-[100px] opacity-20 -z-10" />
                                <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-500 rounded-full blur-[80px] opacity-20 -z-10" />

                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                                        <Briefcase className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl leading-none">Global HQ</h3>
                                        <span className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Çorum</span>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex gap-4 items-start">
                                        <MapPin className="w-5 h-5 text-zinc-500 shrink-0 mt-1" />
                                        <p className="text-zinc-300 leading-relaxed font-light">
                                            Boğazkale, Çorum<br />
                                            Türkiye
                                        </p>
                                    </div>

                                    <div className="h-px w-full bg-white/10" />

                                    <div className="flex justify-between items-center text-sm">
                                        <div className="flex items-center gap-2 text-zinc-400">
                                            <Globe className="w-4 h-4" />
                                            <span>Universal Time</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-emerald-400 font-medium px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            Open Now
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </motion.div>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

export function ContactClientPage() {
    return (
        <LanguageProvider>
            <ContactContent />
        </LanguageProvider>
    );
}

// Default export for cleaner import in page.tsx
export default ContactClientPage;
