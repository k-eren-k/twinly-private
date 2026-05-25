"use client";

import Link from "next/link";
import {
    Brain, Globe, Shield, Calendar, Sparkles, ArrowRight, Check, Terminal, Layers
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useLanguage, LanguageProvider } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, Variants } from "framer-motion";

// --- TİP TANIMLAMALARI ---
interface FeatureItem {
    icon: any;
    title: string;
    description: string;
    color: string;
    size: string;
    items: string[];
    diagramQuery?: string;
}

// --- GLOBAL ANİMASYON VARİANTLARI ---
const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15 }
    }
};

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" }
    },
    hover: {
        scale: 1.02,
        y: -5,
        transition: { type: "spring", stiffness: 400, damping: 10 }
    }
};

function FeatureCard({ feature }: { feature: FeatureItem }) {
    const { t } = useLanguage();
    return (
        <motion.div
            variants={cardVariants}
            whileHover="hover"
            className={`group relative overflow-hidden rounded-[2.5rem] border border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md p-8 transition-shadow hover:shadow-2xl hover:shadow-violet-500/10 flex flex-col justify-between ${feature.size}`}
        >
            <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${feature.color} opacity-10 blur-3xl transition-opacity group-hover:opacity-25`} />

            <div>
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-lg`}>
                    <feature.icon className="h-7 w-7" />
                </div>

                <h3 className="mb-3 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    {feature.title}
                </h3>

                <p className="mb-6 text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {feature.description}
                </p>

                {feature.diagramQuery && (
                    <div className="mb-6 overflow-hidden rounded-xl border border-zinc-200 dark:border-white/5 bg-white/50 dark:bg-black/20 p-2">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 mb-2 pl-1 flex items-center gap-1">
                            <Layers className="w-3 h-3" /> {t("public.features.architectureView") || "Architecture View"}
                        </div>
                        <div className="aspect-video w-full rounded-lg overflow-hidden border border-dashed border-zinc-300 dark:border-zinc-700 relative">
                            <img 
                                src={feature.diagramQuery === "Retrieval-Augmented Generation RAG architecture diagram" 
                                    ? "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80" 
                                    : "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80"} 
                                alt="Feature Architecture" 
                                className="absolute inset-0 w-full h-full object-cover opacity-80"
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap gap-2 mt-auto">
                {feature.items.map((item: string, i: number) => (
                    <span key={i} className="flex items-center gap-1.5 rounded-full bg-zinc-100 dark:bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                        <Check className="h-3 w-3 text-violet-500" /> {item}
                    </span>
                ))}
            </div>
        </motion.div>
    );
}

const fadeInScale: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeOut" } }
};

const slideIn: Variants = {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { delay: 0.4 } }
};

function FeaturesContent() {
    const { t } = useLanguage();

    const features: FeatureItem[] = [
        {
            icon: Brain,
            title: t("public.features.adaptiveBrain") || "Adaptive AI Brain",
            description: t("public.features.adaptiveBrainDesc") || "Learns your voice from documents and style using advanced RAG technology.",
            color: "from-purple-500 to-violet-600",
            size: "md:col-span-2",
            items: [
                t("public.features.toneMatching") || "Tone matching",
                t("public.features.ragSupport") || "RAG Support",
                t("public.features.contextAwareness") || "Context Awareness"
            ],
            diagramQuery: "Retrieval-Augmented Generation RAG architecture diagram"
        },
        {
            icon: Calendar,
            title: t("public.features.smartScheduling") || "Smart Scheduling",
            description: t("public.features.smartSchedulingDesc") || "Auto-negotiates meetings 24/7 without conflicts.",
            color: "from-blue-500 to-cyan-600",
            size: "md:col-span-1",
            items: [
                t("public.features.autoSync") || "Auto-sync",
                t("public.features.timezoneMagic") || "Timezone Magic"
            ]
        },
        {
            icon: Globe,
            title: t("public.features.languages95") || "95+ Languages",
            description: t("public.features.languages95Desc") || "Your twin speaks the world's languages fluently.",
            color: "from-orange-500 to-amber-600",
            size: "md:col-span-1",
            items: [
                t("public.features.realTimeTranslation") || "Real-time translation",
                t("public.features.localDialects") || "Local Dialects"
            ]
        },
        {
            icon: Shield,
            title: t("public.features.safeSecure") || "Safe & Secure",
            description: t("public.features.safeSecureDesc") || "Bank-grade encryption for your data privacy.",
            color: "from-emerald-500 to-teal-600",
            size: "md:col-span-2",
            items: [
                t("public.features.soc2Ready") || "SOC2 Ready",
                t("public.features.e2eEncryption") || "End-to-End Encryption"
            ],
            diagramQuery: "end-to-end encryption data flow diagram"
        }
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-[#050505] selection:bg-violet-500/30 font-sans">
            <PublicNavbar />

            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" />

            <main className="container mx-auto max-w-7xl px-6 pt-32 pb-24">

                {/* --- 2. HERO ANİMASYONU --- */}
                <motion.section
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={staggerContainer}
                    className="mb-24 text-center"
                >
                    <motion.div variants={cardVariants} className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/5 px-4 py-1.5 text-sm font-bold text-violet-600">
                        <Sparkles className="h-4 w-4" /> {t("public.features.badge") || "Powering 2,000+ Digital Twins"}
                    </motion.div>

                    <motion.h1 variants={cardVariants} className="mb-8 text-6xl font-black tracking-tight lg:text-8xl leading-[1.1] text-zinc-900 dark:text-white">
                        {t("public.features.title") || "The Future of"} <br />
                        <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-600 bg-clip-text text-transparent">{t("public.features.titleHighlight") || "Personal Presence"}</span>
                    </motion.h1>

                    <motion.p variants={cardVariants} className="mx-auto max-w-2xl text-xl text-zinc-500 dark:text-zinc-400 mb-8">
                        {t("public.features.subtitle") || "Stop being a static link. Start being an autonomous force. Twinly gives you the tools to be everywhere at once."}
                    </motion.p>

                    <motion.div variants={cardVariants} className="mx-auto max-w-3xl opacity-90 rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 shadow-2xl bg-zinc-900 aspect-[21/9] relative flex items-center justify-center group">
                        <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80" alt="Platform Preview" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-transparent to-transparent pointer-events-none" />
                    </motion.div>

                </motion.section>

                {/* --- 3. BENTO GRID (STAGGERED) --- */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={staggerContainer}
                    className="grid grid-cols-1 gap-6 md:grid-cols-3"
                >
                    {features.map((f, i) => <FeatureCard key={i} feature={f} />)}
                </motion.div>

                {/* --- 4. DEVELOPER SECTION --- */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeInScale}
                    className="group mt-32 rounded-[3rem] p-1 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black shadow-2xl dark:border dark:border-white/5"
                >
                    <div className="rounded-[2.8rem] bg-[#0A0A0A] p-8 md:p-16 flex flex-col lg:flex-row items-center gap-16 overflow-hidden relative">
                        {/* Glow Effect */}
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />

                        <div className="flex-1 space-y-8 relative z-10">
                            <motion.div
                                whileHover={{ rotate: 180 }}
                                className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 border border-white/20"
                            >
                                <Terminal className="text-white h-6 w-6" />
                            </motion.div>

                            <div>
                                <h2 className="text-4xl font-extrabold text-white md:text-6xl tracking-tight leading-tight mb-4">
                                    {t("public.features.apiEconomyTitle") || "Built for the"} <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">{t("public.features.apiEconomyHighlight") || "API Economy"}</span>
                                </h2>
                                <p className="text-zinc-400 text-xl leading-relaxed mb-6">
                                    {t("public.features.apiEconomyDesc") || "Every Twinly profile is a programmable node. We expose a robust REST API and Webhooks to sync data in real-time."}
                                </p>

                                <div className="rounded-xl overflow-hidden border border-white/10 bg-white/5 p-4 mb-8">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                        <span className="text-xs text-zinc-500 uppercase tracking-wider">{t("public.features.systemStatusOp") || "System Status: Operational"}</span>
                                    </div>
                                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-violet-500 w-3/4"></div>
                                    </div>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-black shadow-lg shadow-white/10"
                            >
                                {t("public.features.getApiKey") || "Get API Key"} <ArrowRight className="h-4 w-4" />
                            </motion.button>
                        </div>

                        <motion.div
                            variants={slideIn}
                            className="w-full flex-1 lg:max-w-lg relative z-10"
                        >
                            <div className="rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl p-7 shadow-2xl">
                                <div className="mb-6 flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <div className="h-3 w-3 rounded-full bg-red-500/40" />
                                        <div className="h-3 w-3 rounded-full bg-amber-500/40" />
                                        <div className="h-3 w-3 rounded-full bg-emerald-500/40" />
                                    </div>
                                    <span className="text-xs font-mono text-zinc-500">deploy.ts</span>
                                </div>
                                <pre className="font-mono text-sm sm:text-base text-zinc-300 overflow-x-auto">
                                    <code>
                                        <span className="text-violet-400">import</span> Twinly <span className="text-violet-400">from</span> <span className="text-emerald-400">'@twinly/sdk'</span>;{"\n\n"}
                                        <span className="text-zinc-500">// Initialize your twin</span>{"\n"}
                                        <span className="text-violet-400">const</span> twin = <span className="text-blue-400">new</span> Twinly({`{`} key: <span className="text-emerald-400">'sk_live_...'</span> {`}`});{"\n\n"}
                                        <span className="text-zinc-500">// Deploy changes instantly</span>{"\n"}
                                        <span className="text-violet-400">await</span> twin.brain.<span className="text-blue-400">sync</span>({`{`}{"\n"}
                                        {"  "}source: <span className="text-emerald-400">'./knowledge-base'</span>,{"\n"}
                                        {"  "}mode: <span className="text-emerald-400">'overwrite'</span>{"\n"}
                                        {`}`});
                                    </code>
                                </pre>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

export function FeaturesClientPage() {
    return (
        <LanguageProvider>
            <FeaturesContent />
        </LanguageProvider>
    );
}
export default FeaturesClientPage;
