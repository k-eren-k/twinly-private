"use client";

import Link from "next/link";
import {
    ArrowLeft, Users, MessageSquare, Github, Twitter,
    Calendar, ExternalLink, BookOpen, Sparkles,
    MessageCircle, Heart, Trophy, Code2, ArrowRight
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";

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

// --- DATA ---
const stats = [
    { labelKey: "public.community.stats.members", fallback: "Community Members", value: "2,000+" },
    { labelKey: "public.community.stats.discordOnline", fallback: "Discord Online", value: "24" },
    { labelKey: "public.community.stats.githubStars", fallback: "GitHub Stars", value: "120+" },
    { labelKey: "public.community.stats.contributors", fallback: "Contributors", value: "12+" },
];

const events = [
    {
        key: "townhall",
        date: "Thursday, Oct 24",
        time: "10:00 AM PT",
        typeKey: "public.community.events.townhall.type",
        titleKey: "public.community.events.townhall.title",
        descKey: "public.community.events.townhall.desc"
    },
    {
        key: "workshop",
        date: "Tuesday, Oct 29",
        time: "2:00 PM PT",
        typeKey: "public.community.events.workshop.type",
        titleKey: "public.community.events.workshop.title",
        descKey: "public.community.events.workshop.desc"
    },
];

// --- COMPONENTS ---

function BackgroundGlow() {
    return <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10" />;
}

function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 z-50 origin-left"
            style={{ scaleX }}
        />
    );
}

function AvatarStack() {
    return (
        <div className="flex items-center -space-x-3">
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold relative overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${i % 2 === 0 ? 'from-blue-400 to-indigo-500' : 'from-purple-400 to-pink-500'} opacity-80`} />
                </div>
            ))}
            <div className="w-10 h-10 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold z-10 text-zinc-500">
                +2k
            </div>
        </div>
    );
}

function CommunityContent() {
    const { t } = useLanguage();
    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/20 font-sans">
            <ScrollProgress />
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-32 pb-20">

                {/* HERO SECTION */}
                <motion.section
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="container mx-auto px-4 mb-24 text-center max-w-4xl"
                >
                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 mb-8">
                        <Heart className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                            {t("public.community.badge") || "Join 2,000+ creators"}
                        </span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                        {t("public.community.heroTitleLine1") || "Build better,"} <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                            {t("public.community.heroTitleHighlight") || "together."}
                        </span>
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed">
                        {t("public.community.subtitle") || "Connect with fellow builders, share your work, and shape the future of Twinly. The community is where the magic happens."}
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex justify-center mb-16">
                        <AvatarStack />
                    </motion.div>

                    <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 py-8 border-y border-zinc-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm rounded-2xl">
                        {stats.map((stat) => (
                            <div key={stat.labelKey}>
                                <div className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white">{stat.value}</div>
                                <div className="text-sm font-medium text-zinc-500 uppercase tracking-wider mt-1">{t(stat.labelKey) || stat.fallback}</div>
                            </div>
                        ))}
                    </motion.div>
                </motion.section>

                {/* MAIN CHANNELS (Discord Hero + Others) */}
                <section className="container mx-auto px-4 mb-32">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                        {/* Discord Card (Hero) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="md:col-span-8 p-8 md:p-12 rounded-[2.5rem] bg-[#5865F2] text-white relative overflow-hidden group hover:shadow-2xl hover:shadow-[#5865F2]/30 transition-all duration-500"
                        >
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-6">
                                        <MessageSquare className="w-8 h-8" />
                                        <span className="font-bold text-xl">Discord</span>
                                    </div>
                                    <h3 className="text-3xl md:text-5xl font-bold mb-4">{t("public.community.discordTitle")}</h3>
                                    <p className="text-white/80 text-lg max-w-md">
                                        {t("public.community.discordDesc")}
                                    </p>
                                </div>
                                <div className="mt-12 flex items-center gap-4">
                                    <Button className="bg-white text-[#5865F2] hover:bg-white/90 rounded-full h-12 px-8 text-base font-bold">
                                        {t("public.community.joinServer") || "Join Server"}
                                    </Button>
                                    <div className="flex items-center gap-2 text-sm font-medium bg-black/20 px-4 py-2 rounded-full">
                                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                        {t("public.community.discordOnline") || "24 Online"}
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Background Icons */}
                            <MessageSquare className="absolute -bottom-12 -right-12 w-96 h-96 text-white/10 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                        </motion.div>

                        {/* Right Column: GitHub & Twitter */}
                        <div className="md:col-span-4 flex flex-col gap-6">
                            {/* GitHub */}
                            <motion.a
                                href="#"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.1 }}
                                className="flex-1 p-8 rounded-[2.5rem] bg-zinc-900 dark:bg-zinc-800 text-white relative overflow-hidden group hover:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
                            >
                                <div className="relative z-10">
                                    <Github className="w-8 h-8 mb-4" />
                                    <h3 className="text-2xl font-bold mb-2">GitHub</h3>
                                    <p className="text-zinc-400 mb-6">{t("public.community.githubDesc")}</p>
                                    <div className="flex items-center gap-1 text-sm font-bold group-hover:gap-2 transition-all">
                                        {t("public.community.starProject")} <ArrowRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </motion.a>

                            {/* Twitter/X */}
                            <motion.a
                                href="#"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.2 }}
                                className="flex-1 p-8 rounded-[2.5rem] bg-black text-white relative overflow-hidden group border border-zinc-800 hover:border-zinc-700 transition-colors"
                            >
                                <div className="relative z-10">
                                    <Twitter className="w-8 h-8 mb-4" />
                                    <h3 className="text-2xl font-bold mb-2">Twitter</h3>
                                    <p className="text-zinc-500 mb-6">{t("public.community.twitterDesc")}</p>
                                    <div className="flex items-center gap-1 text-sm font-bold group-hover:gap-2 transition-all">
                                        {t("public.community.followTwinly")} <ArrowRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </motion.a>
                        </div>
                    </div>
                </section>

                {/* RESOURCES (BENTO GRID) */}
                <section className="container mx-auto px-4 mb-32">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("public.community.resourcesTitle") || "Resources"}</h2>
                        <p className="text-zinc-500">{t("public.community.resourcesSubtitle") || "Everything you need to level up."}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                        {/* Forum */}
                        <Link href="/forum" className="md:col-span-2 p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 transition-all group flex flex-col md:flex-row items-center gap-8">
                            <div className="flex-1 text-center md:text-left">
                                <h3 className="text-2xl font-bold mb-2">{t("public.community.forum.title")}</h3>
                                <p className="text-zinc-500 mb-6">
                                    {t("public.community.forum.desc")}
                                </p>
                                <Button variant="outline" className="rounded-full">{t("public.community.forum.visit")}</Button>
                            </div>
                            <div className="w-full md:w-1/2 h-40 bg-white dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-4 rotate-3 group-hover:rotate-0 transition-transform">
                                <div className="space-y-3">
                                    <div className="h-2 w-3/4 bg-zinc-100 dark:bg-zinc-800 rounded" />
                                    <div className="h-2 w-1/2 bg-zinc-100 dark:bg-zinc-800 rounded" />
                                    <div className="flex gap-2 pt-2">
                                        <div className="h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50" />
                                        <div className="flex-1 space-y-1">
                                            <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded" />
                                            <div className="h-2 w-4/5 bg-zinc-100 dark:bg-zinc-800 rounded" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Showcase */}
                        <Link href="/showcase" className="p-8 rounded-[2rem] bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-500/10 hover:border-purple-500/30 transition-all group">
                            <Trophy className="w-10 h-10 text-purple-600 mb-4" />
                            <h3 className="text-xl font-bold mb-2">{t("public.community.showcase.title")}</h3>
                            <p className="text-zinc-500 mb-6 text-sm">
                                {t("public.community.showcase.desc")}
                            </p>
                            <span className="text-sm font-bold text-purple-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                                {t("public.community.showcase.explore")} <ArrowRight className="w-4 h-4" />
                            </span>
                        </Link>

                        {/* Changelog */}
                        <Link href="/changelog" className="p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 transition-all group">
                            <Calendar className="w-10 h-10 text-zinc-400 group-hover:text-indigo-500 transition-colors mb-4" />
                            <h3 className="text-xl font-bold mb-2">{t("public.community.changelog.title")}</h3>
                            <p className="text-zinc-500 text-sm">
                                {t("public.community.changelog.desc")}
                            </p>
                        </Link>

                        {/* Templates */}
                        <Link href="/templates" className="md:col-span-2 p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 transition-all group flex flex-col md:flex-row-reverse items-center gap-8">
                            <div className="flex-1 text-center md:text-left">
                                <h3 className="text-2xl font-bold mb-2">{t("public.community.templates.title")}</h3>
                                <p className="text-zinc-500 mb-6">
                                    {t("public.community.templates.desc")}
                                </p>
                                <Button variant="outline" className="rounded-full">{t("public.community.templates.browse")}</Button>
                            </div>
                            <div className="w-full md:w-1/2 h-40 bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-inner flex items-center justify-center -rotate-2 group-hover:rotate-0 transition-transform">
                                <Code2 className="w-12 h-12 text-zinc-300 dark:text-zinc-600" />
                            </div>
                        </Link>
                    </div>
                </section>

                {/* EVENTS TICKETS */}
                <section className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-3xl font-bold">{t("public.community.upcomingEvents")}</h2>
                            <Button variant="outline" className="rounded-full hidden md:flex">{t("public.community.viewCalendar")}</Button>
                        </div>

                        <div className="space-y-4">
                            {events.map((event, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex flex-col md:flex-row items-center gap-6 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:shadow-lg transition-all group"
                                >
                                    {/* Date Badge */}
                                    <div className="shrink-0 w-full md:w-24 h-24 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex flex-col items-center justify-center text-center border border-zinc-200 dark:border-zinc-700 group-hover:border-indigo-500/50 transition-colors">
                                        <span className="text-xs font-bold uppercase text-red-500">{event.date.split(',')[0]}</span>
                                        <span className="text-2xl font-bold text-zinc-900 dark:text-white">{event.date.split(' ')[1].replace(/[^0-9]/g, '')}</span>
                                    </div>

                                    <div className="flex-1 text-center md:text-left">
                                        <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
                                                {t(event.typeKey)}
                                            </span>
                                            <span className="text-sm text-zinc-500 flex items-center gap-1">
                                                <ClockIcon className="w-3 h-3" /> {event.time}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold mb-2">{t(event.titleKey)}</h3>
                                        <p className="text-zinc-500 text-sm">{t(event.descKey)}</p>
                                    </div>

                                    <div className="shrink-0">
                                        <Button className="rounded-full px-6">{t("public.community.register")}</Button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

            </main>
            <Footer />
        </div>
    );
}

function ClockIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    )
}

export function CommunityClientPage() {
    return (
        <LanguageProvider>
            <CommunityContent />
        </LanguageProvider>
    );
}
export default CommunityClientPage;
