"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
    ArrowLeft, MapPin, Briefcase, Clock, Calendar,
    Share2, CheckCircle2, ChevronRight, Copy, Check,
    Building2, DollarSign
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { getCareerById } from "@/app/actions/careers";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useSpring, Variants } from "framer-motion";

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

// --- COMPONENTS ---

function BackgroundGlow() {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] right-[20%] w-[700px] h-[700px] rounded-full blur-[120px] bg-indigo-500/5 dark:bg-indigo-500/10" />
            <div className="absolute bottom-[10%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[100px] bg-purple-500/5 dark:bg-purple-500/10" />
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150" />
        </div>
    );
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

function JobDetailSkeleton() {
    return (
        <div className="max-w-7xl mx-auto px-4 pt-32 pb-20">
            <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-8" />
            <div className="h-12 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-6" />
            <div className="flex gap-4 mb-12">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-8 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-full animate-pulse" />
                ))}
            </div>
            <div className="grid lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-6">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
                    ))}
                    <div className="h-64 w-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl animate-pulse mt-8" />
                </div>
                <div className="lg:col-span-1">
                    <div className="h-96 w-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl animate-pulse" />
                </div>
            </div>
        </div>
    );
}

function CareerDetailContent() {
    const params = useParams();
    const { t } = useLanguage();
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchJob = async () => {
            if (params.id) {
                // Simulate slight delay for skeleton effect
                // await new Promise(r => setTimeout(r, 800));
                const { data } = await getCareerById(params.id as string);
                setJob(data);
                setLoading(false);
            }
        };
        fetchJob();
    }, [params.id]);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) return (
        <div className="min-h-screen bg-white dark:bg-background">
            <PublicNavbar />
            <JobDetailSkeleton />
        </div>
    );

    if (!job) return (
        <div className="min-h-screen bg-white dark:bg-background flex flex-col items-center justify-center">
            <h1 className="text-2xl font-bold mb-4">{t("careersDetail.jobNotFound")}</h1>
            <Link href="/careers"><Button>{t("careersDetail.backToCareers")}</Button></Link>
        </div>
    );

    // Splitting content for nicer rendering if it's plain text
    const descriptionParagraphs = job.description ? job.description.split('\n\n') : [];
    const requirementsList = job.requirements ? job.requirements.split('\n') : [];

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/20 font-sans">
            <ScrollProgress />
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-32 pb-20">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="container mx-auto px-4 max-w-7xl"
                >
                    {/* BREADCRUMB */}
                    <motion.div variants={itemVariants} className="mb-8">
                        <Link
                            href="/careers"
                            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group"
                        >
                            <div className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                            </div>
                            {t("careersDetail.backToOpenings")}
                        </Link>
                    </motion.div>

                    {/* HERO HEADER */}
                    <motion.div variants={itemVariants} className="mb-12 border-b border-zinc-200 dark:border-zinc-800 pb-12">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-zinc-900 dark:text-white">
                                    {job.title}
                                </h1>
                                <div className="flex flex-wrap gap-3">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        <Briefcase className="w-4 h-4 text-indigo-500" />
                                        {job.department}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        <MapPin className="w-4 h-4 text-indigo-500" />
                                        {job.location}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        <Clock className="w-4 h-4 text-indigo-500" />
                                        {job.type}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        <DollarSign className="w-4 h-4 text-green-500" />
                                        {t("careersDetail.competitiveSalary")}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Button variant="outline" className="rounded-full" onClick={handleCopyLink}>
                                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Share2 className="w-4 h-4 mr-2" />}
                                    {t("careersDetail.share")}
                                </Button>
                            </div>
                        </div>
                    </motion.div>

                    {/* MAIN CONTENT GRID */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                        {/* LEFT COLUMN: Job Description */}
                        <motion.div variants={itemVariants} className="lg:col-span-8 space-y-12">

                            {/* About The Role */}
                            <section>
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                                        <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    {t("careersDetail.aboutRole")}
                                </h2>
                                <div className="prose dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-400 leading-relaxed text-lg">
                                    {descriptionParagraphs.map((para: string, i: number) => (
                                        <p key={i} className="mb-4">{para}</p>
                                    ))}
                                </div>
                            </section>

                            {/* Requirements */}
                            {requirementsList.length > 0 && (
                                <section className="p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                                            <CheckCircle2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        {t("careersDetail.whatLookingFor")}
                                    </h2>
                                    <ul className="space-y-4">
                                        {requirementsList.map((req: string, i: number) => (
                                            <li key={i} className="flex items-start gap-3 text-zinc-700 dark:text-zinc-300">
                                                <div className="mt-1 p-0.5 rounded-full bg-indigo-500/10 dark:bg-indigo-400/20">
                                                    <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                                </div>
                                                <span className="flex-1">{req}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </motion.div>

                        {/* RIGHT COLUMN: Sticky Sidebar */}
                        <div className="lg:col-span-4">
                            <motion.div
                                variants={itemVariants}
                                className="sticky top-28 space-y-6"
                            >
                                {/* Application Card */}
                                <div className="p-8 rounded-[2rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-200/20 dark:shadow-black/20">
                                    <h3 className="text-xl font-bold mb-2">{t("careersDetail.readyApply")}</h3>
                                    <p className="text-sm text-zinc-500 mb-6">
                                        {t("careersDetail.applySubtitle")}
                                    </p>

                                    <Button className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-indigo-500/20 mb-4" asChild>
                                        <a href={`mailto:careers@twinly.inc?subject=Application for ${job.title}`}>
                                            {t("careersDetail.applyPosition")}
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </a>
                                    </Button>

                                    <p className="text-xs text-center text-zinc-400">
                                        {t("careersDetail.replyTime")}
                                    </p>
                                </div>

                                {/* Hiring Manager Card */}
                                <div className="p-6 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[#0B0B0C] font-bold text-lg shadow-md">
                                        M
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-0.5">{t("careersDetail.hiringManager")}</p>
                                        <p className="font-semibold text-zinc-900 dark:text-white">Marcus Johnson</p>
                                        <p className="text-xs text-zinc-500">{t("careersDetail.headOf")} {job.department}</p>
                                    </div>
                                </div>

                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

export default function CareerDetailPage() {
    return (
        <LanguageProvider>
            <CareerDetailContent />
        </LanguageProvider>
    );
}