"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
    Check, X, Zap, Shield, Globe, Sparkles,
    ArrowRight, Lock, Fingerprint, Star, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useLanguage, LanguageProvider } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePaddle } from "@/components/PaddleProvider";
import {
    getCanonicalAppOrigin,
    normalizePaddlePriceId,
    isValidPaddlePriceId,
    DEFAULT_PADDLE_PRO_PRICE_ID,
    DEFAULT_PADDLE_PRO_YEARLY_PRICE_ID,
    DEFAULT_PADDLE_PRO_PLUS_PRICE_ID,
    DEFAULT_PADDLE_PRO_PLUS_YEARLY_PRICE_ID,
} from "@/lib/paddle-utils";

function PricingContent({ currentPlan = "free" }: { currentPlan?: string }) {
    const { t, language } = useLanguage();
    const [isYearly, setIsYearly] = useState(false);
    const { data: session } = useSession();
    const router = useRouter();
    const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

    const paddle = usePaddle();

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const handlePlanCheckout = async (planKey: "pro" | "pro_plus") => {
        if (!session?.user) {
            router.push(`/signup?plan=${planKey}`);
            return;
        }

        let priceId = "";
        if (isYearly) {
            if (planKey === "pro") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_YEARLY_PRICE_ID || DEFAULT_PADDLE_PRO_YEARLY_PRICE_ID;
            if (planKey === "pro_plus") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PLUS_YEARLY_PRICE_ID || DEFAULT_PADDLE_PRO_PLUS_YEARLY_PRICE_ID;
        } else {
            if (planKey === "pro") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID || DEFAULT_PADDLE_PRO_PRICE_ID;
            if (planKey === "pro_plus") priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PLUS_PRICE_ID || DEFAULT_PADDLE_PRO_PLUS_PRICE_ID;
        }

        priceId = normalizePaddlePriceId(priceId);

        if (!priceId || !isValidPaddlePriceId(priceId)) {
            console.error("Invalid Paddle priceId:", priceId);
            alert(language === "tr" ? "Fiyatlandırma yapılandırması eksik." : "Pricing configuration missing.");
            return;
        }

        setLoadingPlan(planKey);
        try {
            paddle?.Checkout.open({
                items: [{ priceId: priceId, quantity: 1 }],
                customer: session.user.email ? { email: session.user.email } : undefined,
                settings: {
                    successUrl: `${getCanonicalAppOrigin()}/pricing`
                }
            });
        } catch (err) {
            console.error(err);
            alert(language === "tr" ? "Ödeme ekranı açılırken hata oluştu." : "Error opening checkout.");
        } finally {
            setLoadingPlan(null);
        }
    };

    if (!mounted) {
        return (
            <div className="min-h-screen bg-[#fafafa] dark:bg-[#030303] text-zinc-900 dark:text-zinc-100 selection:bg-violet-500/30 overflow-x-hidden">
                <PublicNavbar />
                <div className="fixed inset-0 -z-10">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-violet-600/10 blur-[120px] rounded-full opacity-50" />
                </div>
                <main className="container mx-auto max-w-7xl px-6 pt-32 pb-24 flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
                </main>
                <Footer />
            </div>
        );
    }


    const plans = [
        {
            name: t("public.pricing.freeName") || "Free",
            price: 0,
            yearlyPrice: 0,
            description: t("public.pricing.freeDesc") || "Dijital dünyayı deneme sürümüyle keşfedin.",
            features: language === "tr"
                ? ["1 Dijital İkiz", "100 AI Sohbeti", "5 Bilgi Bloğu", t("public.pricing.basic") + " Analitik"]
                : ["1 Digital Twin", "100 AI Chats", "5 Knowledge Blocks", t("public.pricing.basic") + " Analytics"],
            notIncluded: language === "tr"
                ? ["Özel Alan Adı", "Gelişmiş Temalar"]
                : ["Custom Domain", "Advanced Themes"],
            cta: t("public.pricing.freeCta") || "Ücretsiz Başla",
            popular: false,
        },
        {
            name: "Pro",
            price: 4,
            yearlyPrice: 3.2,
            description: t("public.pricing.proDesc") || "Profesyonel içerik üreticileri için tam güç.",
            features: language === "tr"
                ? [t("public.pricing.unlimited") + " İkiz", t("public.pricing.unlimited") + " AI Sohbeti", "Tema Oluşturucu", "Custom Domain", "Takvim Senkronizasyonu", "Öncelikli Destek"]
                : [t("public.pricing.unlimited") + " Twins", t("public.pricing.unlimited") + " AI Chats", "Theme Builder", "Custom Domain", "Calendar Sync", "Priority Support"],
            cta: t("public.pricing.proCta") || "Pro'ya Geç",
            popular: true,
        },
        {
            name: "Pro Plus",
            price: 8,
            yearlyPrice: 6.4,
            description: language === "tr" ? "Kurumsal ihtiyaçlar için ölçeklenebilir çözümler." : "Scalable solutions for high-end needs.",
            features: language === "tr"
                ? [t("public.pricing.teamManagement"), "SSO & SAML", "Özel Temsilci", t("public.pricing.whiteLabel") + " Arayüz", "SLA Garantisi"]
                : [t("public.pricing.teamManagement"), "SSO & SAML", "Dedicated Representative", t("public.pricing.whiteLabel") + " Interface", "SLA Guarantee"],
            cta: language === "tr" ? "Pro Plus'a Geç" : "Go Pro Plus",
            popular: false,
        }
    ];

    const comparisonFeatures = [
        {
            category: t("public.pricing.aiFeatures") || "AI Features",
            items: [
                { name: language === "tr" ? "AI Sohbet Limiti" : "AI Chat Limit", free: "100", pro: t("public.pricing.unlimited") || "Unlimited", proPlus: t("public.pricing.unlimited") || "Unlimited" },
                { name: language === "tr" ? "Bilgi Blokları" : "Knowledge Blocks", free: "5", pro: t("public.pricing.unlimited") || "Unlimited", proPlus: t("public.pricing.unlimited") || "Unlimited" },
                { name: language === "tr" ? "AI Model Erişimi" : "AI Model Access", free: t("public.pricing.standard") || "Standard", pro: t("public.pricing.advanced") || "Advanced", proPlus: t("public.pricing.ultra") || "Ultra" },
                { name: language === "tr" ? "Ses Klonlama" : "Voice Cloning", free: false, pro: true, proPlus: true },
            ]
        },
        {
            category: t("public.pricing.designCustomization") || "Design & Customization",
            items: [
                { name: language === "tr" ? "Dijital İkiz Sayısı" : "Digital Twin Count", free: "1", pro: t("public.pricing.unlimited") || "Unlimited", proPlus: t("public.pricing.unlimited") || "Unlimited" },
                { name: language === "tr" ? "Premium Temalar" : "Premium Themes", free: t("public.pricing.basic") || "Basic", pro: t("public.pricing.all") || "All", proPlus: t("public.pricing.allPlusCustom") || "All + Custom" },
                { name: language === "tr" ? "Tema Oluşturucu" : "Theme Builder", free: false, pro: true, proPlus: true },
                { name: language === "tr" ? "Özel Alan Adı" : "Custom Domain", free: false, pro: true, proPlus: true },
            ]
        },
        {
            category: t("public.pricing.analyticsManagement") || "Analytics & Management",
            items: [
                { name: language === "tr" ? "Analitik" : "Analytics", free: t("public.pricing.basic") || "Basic", pro: t("public.pricing.advanced") || "Advanced", proPlus: t("public.pricing.realTime") || "Real-time" },
                { name: language === "tr" ? "Takvim Senkronu" : "Calendar Sync", free: false, pro: true, proPlus: true },
                { name: language === "tr" ? "Ekip Yönetimi" : "Team Management", free: false, pro: false, proPlus: true },
                { name: language === "tr" ? "Beyaz Etiket (White-label)" : "White-label", free: false, pro: false, proPlus: true },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#fafafa] dark:bg-[#030303] text-zinc-900 dark:text-zinc-100 selection:bg-violet-500/30 overflow-x-hidden">
            <PublicNavbar />

            {/* --- MODERN BACKGROUND --- */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-violet-600/10 blur-[120px] rounded-full opacity-50" />
            </div>

            <main className="container mx-auto max-w-7xl px-6 pt-32 pb-24">

                {/* --- HEADER --- */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-20"
                >
                    <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 text-xs font-medium mb-6"
                    >
                        <Sparkles className="w-3 h-3 text-violet-500" />
                        <span className="text-zinc-600 dark:text-zinc-400">{t("public.pricing.transparentPricing") || "Transparent and Flexible Pricing"}</span>
                    </motion.div>

                    <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent">
                        {t("public.pricing.chooseYourPlan") || "Choose Your Plan"}
                    </h1>

                    {/* Toggle */}
                    <div className="flex items-center justify-center gap-4">
                        <span className={`text-sm ${!isYearly ? "text-zinc-900 dark:text-white font-semibold" : "text-zinc-500"}`}>{t("public.pricing.monthly") || "Aylık"}</span>
                        <button
                            onClick={() => setIsYearly(!isYearly)}
                            className="relative w-12 h-6 bg-zinc-200 dark:bg-zinc-800 rounded-full p-1 transition-all duration-300 hover:ring-4 ring-violet-500/10"
                        >
                            <motion.div
                                animate={{ x: isYearly ? 24 : 0 }}
                                className="w-4 h-4 bg-violet-600 rounded-full shadow-sm"
                            />
                        </button>
                        <span className={`text-sm flex items-center gap-2 ${isYearly ? "text-zinc-900 dark:text-white font-semibold" : "text-zinc-500"}`}>
                            {t("public.pricing.yearly") || "Yıllık"}
                            <span className="bg-emerald-500/10 text-emerald-500 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/20">
                                {t("public.pricing.yearlyDiscount") || "-20% İndirim"}
                            </span>
                        </span>
                    </div>
                </motion.div>

                {/* Developer Mode removed as requested */}

                {/* --- PRICING GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative mb-32">
                    {plans.map((plan, i) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`group relative flex flex-col rounded-[50px] p-8 transition-all duration-300 ${plan.popular
                                ? "bg-white dark:bg-zinc-900 shadow-[0_0_50px_-12px_rgba(139,92,246,0.3)] border-2 border-violet-500 ring-4 ring-violet-500/5 scale-105 z-10"
                                : "bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 backdrop-blur-sm"
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-violet-600 text-white px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                                    {t("public.pricing.mostPopular") || "En Popüler"}
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className="text-lg font-bold mb-2 uppercase tracking-tight">{plan.name}</h3>
                                <p className="text-sm text-zinc-500 leading-relaxed min-h-[40px]">{plan.description}</p>
                            </div>

                            <div className="mb-8">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-5xl font-bold tracking-tighter">
                                        $<AnimatePresence mode="wait" initial={false}>
                                            {plan.price === 0 ? (
                                                <span key="free">00</span>
                                            ) : (
                                                <motion.span
                                                    key={isYearly ? "y" : "m"}
                                                    initial={{ opacity: 0, y: isYearly ? -15 : 15 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: isYearly ? 15 : -15 }}
                                                    transition={{ duration: 0.2, ease: "easeOut" }}
                                                    className="inline-block"
                                                >
                                                    {(isYearly ? plan.yearlyPrice : plan.price).toString().padStart(2, '0')}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </span>
                                    <span className="text-zinc-500 font-medium">{t("public.pricing.perMonth") || "/ay"}</span>
                                    {plan.price > 0 && <span className="text-xs text-zinc-400 ml-1">+ KDV</span>}
                                </div>
                                {isYearly && plan.price > 0 && (
                                    <p className="text-xs text-emerald-500 mt-2 font-medium">{t("public.pricing.billedYearly") || "Yıllık faturalandırılır"}</p>
                                )}
                            </div>

                            {(() => {
                                const isFree = plan.price === 0;
                                const planKey = plan.name === "Pro" ? "pro" : plan.name === "Pro Plus" ? "pro_plus" : "free";
                                
                                // Check button text dynamically
                                let ctaText = plan.cta;
                                let isCurrent = currentPlan === planKey;
                                let isUpgrade = currentPlan === "pro" && planKey === "pro_plus";
                                let isDowngrade = currentPlan === "pro_plus" && planKey === "pro";

                                if (isCurrent) {
                                    ctaText = language === "tr" 
                                        ? (planKey === "pro" ? "Zaten Pro'sunuz" : planKey === "pro_plus" ? "Zaten Pro Plus'sınız" : "Mevcut Ücretsiz Plan")
                                        : (planKey === "pro" ? "Already Pro" : planKey === "pro_plus" ? "Already Pro Plus" : "Current Free Plan");
                                } else if (isUpgrade) {
                                    ctaText = language === "tr" ? "Mevcut Planı Yükselt" : "Upgrade Existing Plan";
                                } else if (isDowngrade) {
                                    ctaText = language === "tr" ? "Pro Planına Geç" : "Switch to Pro";
                                }

                                if (isFree) {
                                    return (
                                        <Link href={session?.user ? "/dashboard" : "/signup"} className="mb-10 w-full block">
                                            <Button 
                                                disabled={isCurrent}
                                                className={`w-full h-12 rounded-xl font-semibold transition-all ${isCurrent
                                                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 border border-zinc-200 dark:border-zinc-700 cursor-not-allowed"
                                                    : "bg-zinc-900 dark:bg-white text-white dark:text-black hover:opacity-90"
                                                    }`}
                                            >
                                                {ctaText}
                                                {!isCurrent && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
                                            </Button>
                                        </Link>
                                    );
                                } else {
                                    return (
                                        <Button 
                                            onClick={() => handlePlanCheckout(planKey as any)}
                                            disabled={loadingPlan !== null || isCurrent}
                                            className={`w-full h-12 rounded-xl font-semibold transition-all mb-10 ${isCurrent
                                                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 border border-zinc-200 dark:border-zinc-700 cursor-not-allowed"
                                                : plan.popular
                                                    ? "bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/20"
                                                    : "bg-zinc-900 dark:bg-white text-white dark:text-black hover:opacity-90"
                                                }`}
                                        >
                                            {loadingPlan === planKey ? (
                                                <Loader2 className="w-4 h-4 animate-spin mr-2 text-current" />
                                            ) : null}
                                            {ctaText}
                                            {!isCurrent && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
                                        </Button>
                                    );
                                }
                            })()}

                            <div className="space-y-4 flex-grow">
                                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{t("public.pricing.features") || "Özellikler"}</p>
                                {plan.features.map(feat => (
                                    <div key={feat} className="flex items-start gap-3 text-sm">
                                        <div className="mt-0.5 p-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                                            <Check className="w-3 h-3" />
                                        </div>
                                        <span className="text-zinc-600 dark:text-zinc-300">{feat}</span>
                                    </div>
                                ))}
                                {plan.notIncluded?.map(feat => (
                                    <div key={feat} className="flex items-start gap-3 text-sm opacity-40">
                                        <div className="mt-0.5 p-0.5">
                                            <X className="w-3 h-3" />
                                        </div>
                                        <span className="text-zinc-500 line-through">{feat}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* --- DETAILED COMPARISON TABLE --- */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-40 overflow-hidden rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 backdrop-blur-md shadow-xl"
                >
                    <div className="p-8 md:p-12">
                        <h2 className="text-3xl font-bold mb-10 text-center">{t("public.pricing.detailedComparison") || "Detailed Comparison"}</h2>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                                        <th className="py-6 px-4 text-zinc-400 font-medium uppercase tracking-wider text-xs w-1/4">Feature</th>
                                        <th className="py-6 px-4 font-bold text-lg w-1/4 text-center">Free</th>
                                        <th className="py-6 px-4 font-bold text-lg w-1/4 text-center text-violet-600 dark:text-violet-400">Pro</th>
                                        <th className="py-6 px-4 font-bold text-lg w-1/4 text-center text-indigo-600 dark:text-indigo-400">Pro Plus</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparisonFeatures.map((cat, ci) => (
                                        <React.Fragment key={ci}>
                                            <tr className="bg-zinc-50 dark:bg-zinc-800/30">
                                                <td colSpan={4} className="py-3 px-4 text-xs font-bold uppercase tracking-widest text-zinc-500">
                                                    {cat.category}
                                                </td>
                                            </tr>
                                            {cat.items.map((item, ii) => (
                                                <tr key={ii} className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                                                    <td className="py-5 px-4 text-sm font-medium text-zinc-700 dark:text-zinc-300 italic">{item.name}</td>
                                                    <td className="py-5 px-4 text-center text-sm font-medium">
                                                        {typeof item.free === 'boolean' ? (item.free ? <Check className="w-5 h-5 text-emerald-500 mx-auto" /> : <X className="w-5 h-5 text-zinc-300 mx-auto" />) : item.free}
                                                    </td>
                                                    <td className="py-5 px-4 text-center text-sm font-bold text-violet-600 dark:text-violet-400">
                                                        {typeof item.pro === 'boolean' ? (item.pro ? <Check className="w-5 h-5 mx-auto" /> : <X className="w-5 h-5 opacity-20 mx-auto" />) : item.pro}
                                                    </td>
                                                    <td className="py-5 px-4 text-center text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                                        {typeof item.proPlus === 'boolean' ? (item.proPlus ? <Check className="w-5 h-5 mx-auto" /> : <X className="w-5 h-5 opacity-20 mx-auto" />) : item.proPlus}
                                                    </td>
                                                </tr>
                                            ))}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </motion.div>

                {/* --- BENTO TRUST SECTION --- */}
                <div className="mt-40 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 p-8 rounded-[2rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between overflow-hidden relative group">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-violet-500/10 rounded-2xl flex items-center justify-center mb-6 border border-violet-500/20 text-violet-600">
                                <Lock className="w-6 h-6" />
                            </div>
                            <h4 className="text-3xl font-bold mb-4 tracking-tight">{t("public.pricing.securityTitle") || "AES-256 Data Protection"}</h4>
                            <p className="text-zinc-500 text-lg leading-relaxed max-w-md">
                                {t("public.pricing.securityDesc") || "Your knowledge blocks are protected with military-grade encryption. Your data can only be accessed with your key."}
                            </p>
                        </div>
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Fingerprint size={240} />
                        </div>
                    </div>

                    <div className="md:col-span-5 p-8 rounded-[2rem] bg-violet-600 text-white flex flex-col items-center justify-center text-center relative overflow-hidden shadow-2xl shadow-violet-500/20">
                        <motion.div
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent"
                        />
                        <Star className="w-8 h-8 mb-4 fill-white" />
                        <div className="text-6xl font-black mb-2 tracking-tighter">99.9%</div>
                        <div className="text-sm font-bold uppercase tracking-[0.2em] opacity-80 text-violet-100">{t("public.pricing.uptimeTitle") || "Uptime Guarantee"}</div>
                    </div>

                    <div className="md:col-span-5 p-8 rounded-[2rem] bg-zinc-100 dark:bg-zinc-800/50 flex items-center gap-6 border border-zinc-200 dark:border-zinc-800">
                        <div className="w-14 h-14 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm flex items-center justify-center shrink-0">
                            <Globe className="w-7 h-7 text-indigo-500" />
                        </div>
                        <div>
                            <div className="text-xl font-bold italic">{t("public.pricing.globalEdgeTitle") || "Global Edge"}</div>
                            <div className="text-sm text-zinc-500">{t("public.pricing.globalEdgeDesc") || "Low latency in 12 locations worldwide."}</div>
                        </div>
                    </div>

                    <div className="md:col-span-7 p-8 rounded-[2rem] bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black flex items-center justify-between group cursor-pointer overflow-hidden">
                        <div className="flex flex-col">
                            <span className="text-sm font-medium opacity-60">{t("public.pricing.moreInfo") || "Need more?"}</span>
                            <span className="text-2xl font-bold tracking-tight">{t("public.pricing.contactCorporate") || "Contact for Corporate Solutions"}</span>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white dark:bg-black flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ArrowRight className="w-5 h-5 text-black dark:text-white" />
                        </div>
                    </div>
                </div>

            </main>

            <Footer />
        </div>
    );
}

export function PricingClientPage({ currentPlan = "free" }: { currentPlan?: string }) {
    return (
        <LanguageProvider>
            <PricingContent currentPlan={currentPlan} />
        </LanguageProvider>
    );
}

export default PricingClientPage;
