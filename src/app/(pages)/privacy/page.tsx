"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    Shield, Lock, Eye, Database, Globe, UserCheck,
    Clock, Mail, ArrowLeft, ArrowUp, Sparkles, CheckCircle2,
    FileText, Server, Share2, AlertCircle
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring, AnimatePresence, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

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

// --- BACKGROUND PATTERN ---
function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full bg-gradient-to-b from-violet-500/[0.03] to-transparent blur-3xl" />
        </div>
    );
}

// --- SCROLL PROGRESS ---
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
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800 hover:scale-110 transition-transform group"
                >
                    <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-200 dark:stroke-zinc-800 fill-none stroke-[3px]" />
                        <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-violet-600 fill-none stroke-[3px]" style={{ pathLength: scalePath }} />
                    </svg>
                    <ArrowUp className="w-5 h-5 text-zinc-600 dark:text-zinc-400 group-hover:text-violet-600 transition-colors" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}

function PrivacyContent() {
    const { t } = useLanguage();
    const [activeSection, setActiveSection] = useState("collection");

    // Scroll spy effect for navigation
    useEffect(() => {
        const handleScroll = () => {
            const sections = document.querySelectorAll("section[id]");
            let current = "";
            sections.forEach((section) => {
                const sectionTop = (section as HTMLElement).offsetTop;
                if (window.scrollY >= sectionTop - 200) {
                    current = section.getAttribute("id") || "";
                }
            });
            if (current) setActiveSection(current);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const sections = [
        {
            id: "collection",
            icon: Database,
            title: t("public.privacy.sectionCollection") || "Data Collection",
            color: "blue",
            content: [
                { subtitle: t("public.privacy.accountInfo") || "Account Essentials", text: t("public.privacy.accountInfoDesc") || "Identity info like name, email, and secure password hash necessary for account access.", icon: UserCheck },
                { subtitle: t("public.privacy.profileData") || "Twin Knowledge", text: t("public.privacy.profileDataDesc") || "Data you explicitly upload to train your digital twin, including files, text, and FAQs.", icon: FileText },
                { subtitle: t("public.privacy.usageData") || "Interaction Logs", text: t("public.privacy.usageDataDesc") || "Anonymized metrics on how you use the dashboard to help us improve UX.", icon: Sparkles },
                { subtitle: t("public.privacy.deviceInfo") || "Technical Fingerprint", text: t("public.privacy.deviceInfoDesc") || "Browser type, IP address (for security), and device identifiers.", icon: Server }
            ]
        },
        {
            id: "use",
            icon: Eye,
            title: t("public.privacy.sectionUse") || "How We Use Data",
            color: "violet",
            content: [
                { subtitle: t("public.privacy.serviceDelivery") || "Core Operation", text: t("public.privacy.serviceDeliveryDesc") || "To create, train, and operate your AI digital twin and process real-time conversations.", icon: Sparkles },
                { subtitle: t("public.privacy.improvement") || "Service Improvement", text: t("public.privacy.improvementDesc") || "To debug issues, analyze performance, and train our generalized AI models (anonymized).", icon: Sparkles },
                { subtitle: t("public.privacy.legalCompliance") || "Security & Safety", text: t("public.privacy.legalComplianceDesc") || "To detect fraud, prevent abuse, and ensure the platform remains secure for everyone.", icon: Shield },
                { subtitle: t("public.privacy.communication") || "Communication", text: t("public.privacy.communicationDesc") || "To send transactional emails, security alerts, and feature updates.", icon: Mail }
            ]
        },
        {
            id: "sharing",
            icon: Share2,
            title: t("public.privacy.sectionSharing") || "Data Sharing",
            color: "emerald",
            content: [
                { subtitle: t("public.privacy.serviceProviders") || "Trusted Processors", text: t("public.privacy.serviceProvidersDesc") || "We share strictly necessary data with infrastructure partners like AWS and Stripe.", icon: Server },
                { subtitle: t("public.privacy.legalRequirements") || "Legal Obligations", text: t("public.privacy.legalRequirementsDesc") || "We may disclose data if compelled by valid legal processes or subpoenas.", icon: FileText },
                { subtitle: t("public.privacy.noDataSelling") || "No Data Selling", text: t("public.privacy.noDataSellingDesc") || "We do not sell your personal data to advertisers or third parties. Ever.", icon: Shield },
                { subtitle: t("public.privacy.withConsent") || "User Consent", text: t("public.privacy.withConsentDesc") || "Any other sharing happens only with your explicit, opt-in consent.", icon: UserCheck }
            ]
        },
        {
            id: "security",
            icon: Lock,
            title: t("public.privacy.sectionSecurity") || "Security Measures",
            color: "rose",
            content: [
                { subtitle: t("public.privacy.encryption") || "End-to-End Encryption", text: t("public.privacy.encryptionDesc") || "Data is encrypted in transit (TLS 1.3) and at rest (AES-256) standards.", icon: Lock },
                { subtitle: t("public.privacy.accessControls") || "Access Control", text: t("public.privacy.accessControlsDesc") || "Strict role-based access control (RBAC) for employees. Principle of least privilege.", icon: Shield },
                { subtitle: t("public.privacy.monitoring") || "Regular Audits", text: t("public.privacy.monitoringDesc") || "We undergo regular third-party security audits and penetration testing.", icon: FileText },
                { subtitle: t("public.privacy.breachNotification") || "Breach Notification", text: t("public.privacy.breachNotificationDesc") || "In the unlikely event of a breach, we guarantee notification within 72 hours.", icon: AlertCircle }
            ]
        }
    ];

    const getColorClasses = (color: string) => {
        switch (color) {
            case "blue": return "bg-blue-500 text-white shadow-blue-500/30";
            case "violet": return "bg-violet-500 text-white shadow-violet-500/30";
            case "emerald": return "bg-emerald-500 text-white shadow-emerald-500/30";
            case "rose": return "bg-rose-500 text-white shadow-rose-500/30";
            default: return "bg-zinc-500 text-white";
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans selection:bg-violet-500/20">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-24">
                <motion.section
                    initial="hidden" animate="visible" variants={containerVariants}
                    className="container mx-auto px-4 mb-20 max-w-4xl text-center"
                >
                    <motion.div variants={itemVariants}>
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-violet-600 mb-8 transition-colors group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            {t("public.privacy.backToHome") || "Back to Home"}
                        </Link>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 text-violet-600 text-xs font-bold mb-6">
                            <Shield className="w-4 h-4" />
                            {t("public.privacy.badge") || "Privacy & Data Protection"}
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">
                            {t("public.privacy.title") || "Your Data. Your Control."}
                        </h1>
                        <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                            {t("public.privacy.subtitle") || "At Twinly, we believe personal presence infrastructure should be built on a foundation of radical transparency and uncompromising security."}
                        </p>
                    </motion.div>
                </motion.section>

                <div className="container mx-auto px-4 max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <aside className="lg:col-span-3">
                        <div className="sticky top-32 space-y-2">
                            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 ml-4">
                                {t("public.privacy.onThisPage") || "On this page"}
                            </p>
                            {sections.map((section) => (
                                <button
                                    key={section.id}
                                    onClick={() => document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                                        activeSection === section.id
                                            ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                                            : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    )}
                                >
                                    <section.icon className="w-4 h-4" />
                                    {section.title}
                                </button>
                            ))}
                        </div>
                    </aside>

                    <div className="lg:col-span-9 space-y-24">
                        {sections.map((section) => (
                            <motion.section
                                key={section.id}
                                id={section.id}
                                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
                                variants={containerVariants}
                                className="scroll-mt-32"
                            >
                                <motion.div variants={itemVariants} className="flex items-center gap-4 mb-10">
                                    <div className={cn("w-14 h-14 rounded-3xl flex items-center justify-center shadow-xl", getColorClasses(section.color))}>
                                        <section.icon className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black tracking-tight">{section.title}</h2>
                                        <div className="h-1.5 w-12 bg-violet-600 rounded-full mt-2" />
                                    </div>
                                </motion.div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {section.content.map((item, idx) => (
                                        <motion.div
                                            key={idx}
                                            variants={itemVariants}
                                            className="group p-8 rounded-[2.5rem] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-violet-500/50 transition-all duration-500"
                                        >
                                            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:bg-violet-600 group-hover:text-[#0B0B0C] transition-all duration-500">
                                                <item.icon className="w-5 h-5" />
                                            </div>
                                            <h3 className="text-lg font-bold mb-3">{item.subtitle}</h3>
                                            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
                                                {item.text}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.section>
                        ))}

                        <motion.section
                            variants={itemVariants}
                            className="p-10 md:p-16 rounded-[3.5rem] bg-zinc-900 text-white relative overflow-hidden group"
                        >
                            <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 blur-[100px] -mr-48 -mt-48 rounded-full" />
                            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 blur-[100px] -ml-48 -mb-48 rounded-full" />

                            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                                <div>
                                    <h2 className="text-4xl font-black mb-6 tracking-tight">
                                        {t("public.privacy.contactTitle") || "Questions about your data?"}
                                    </h2>
                                    <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
                                        {t("public.privacy.contactDesc") || "Our Data Protection Officer is ready to help you with any privacy concerns or data requests."}
                                    </p>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 group/item">
                                            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover/item:bg-violet-600 transition-colors">
                                                <Mail className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Email</p>
                                                <p className="font-bold text-lg">privacy@twinly.me</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                                                <CheckCircle2 className="w-5 h-5" />
                                            </div>
                                            <span className="font-bold">GDPR & KVKK Compliant</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-500 flex items-center justify-center">
                                                <Clock className="w-5 h-5" />
                                            </div>
                                            <span>24h Response</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md">
                                    <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/10">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center font-bold text-[#0B0B0C]">
                                            HQ
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">Twinly Headquarters</p>
                                            <address className="not-italic text-sm text-zinc-300 space-y-1">
                                                <p>Boğazkale, Çorum</p>
                                                <p>Türkiye</p>
                                            </address>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.section>
                    </div>
                </div>
            </main>

            <ScrollProgress />
            <Footer />
        </div>
    );
}

export default function PrivacyPage() {
    return (
        <LanguageProvider>
            <PrivacyContent />
        </LanguageProvider>
    );
}
