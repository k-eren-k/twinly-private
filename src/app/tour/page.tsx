"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Sparkles, Brain, TrendingUp, Link2, BarChart3 } from "lucide-react";

const slides = [
    {
        id: 1,
        title: "Twinly'e Hoşgeldin",
        description: "Yapay zeka ile kendini klonla, müşterilerinle 7/24 kesintisiz iletişim kur.",
        icon: <Sparkles className="w-16 h-16 text-orange-500" />,
        gradient: "from-orange-600/25 to-amber-600/5",
        bgGradient: "from-orange-500 to-amber-500",
        shadowColor: "shadow-orange-500/20",
        glowColor: "bg-orange-500",
    },
    {
        id: 2,
        title: "Kendi Dijital İkizin",
        description: "Özel eğitilmiş yapay zekan, sesini ve tarzını öğrenip senin yerine profesyonelce yanıt versin.",
        icon: <Brain className="w-16 h-16 text-violet-500" />,
        gradient: "from-violet-600/25 to-fuchsia-600/5",
        bgGradient: "from-violet-500 to-fuchsia-500",
        shadowColor: "shadow-violet-500/20",
        glowColor: "bg-violet-500",
    },
    {
        id: 3,
        title: "Daha Fazla Kazanç",
        description: "Gelen talepleri anında satışa dönüştür. Sen uyurken bile işin büyümeye devam etsin.",
        icon: <TrendingUp className="w-16 h-16 text-emerald-500" />,
        gradient: "from-emerald-600/25 to-teal-600/5",
        bgGradient: "from-emerald-500 to-teal-500",
        shadowColor: "shadow-emerald-500/20",
        glowColor: "bg-emerald-500",
    },
    {
        id: 4,
        title: "Güçlü Entegrasyonlar",
        description: "Spotify, GitHub, LinkedIn ve Twitter hesaplarını bağla, ikizini tüm kanallarda aktif et.",
        icon: <Link2 className="w-16 h-16 text-blue-500" />,
        gradient: "from-blue-600/25 to-cyan-600/5",
        bgGradient: "from-blue-500 to-cyan-500",
        shadowColor: "shadow-blue-500/20",
        glowColor: "bg-blue-500",
    },
    {
        id: 5,
        title: "Veriye Dayalı Büyüme",
        description: "Dijital ikizinin yaptığı görüşmeleri, kazandırdığı müşterileri ve analitik raporları anlık takip et.",
        icon: <BarChart3 className="w-16 h-16 text-rose-500" />,
        gradient: "from-rose-600/25 to-pink-600/5",
        bgGradient: "from-rose-500 to-pink-500",
        shadowColor: "shadow-rose-500/20",
        glowColor: "bg-rose-500",
    }
];

export default function TourPage() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isMounted, setIsMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setIsMounted(true);
        // Güvenlik: Eğer turu daha önce bitirdiyse direkt login sayfasına at
        if (localStorage.getItem("twinly_mobile_onboarding_seen") === "1") {
            router.replace("/auth/login");
        }
    }, [router]);

    if (!isMounted) return null;

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide((prev) => prev + 1);
        } else {
            localStorage.setItem("twinly_mobile_onboarding_seen", "1");
            router.push("/auth/login");
        }
    };

    const handleSkip = () => {
        localStorage.setItem("twinly_mobile_onboarding_seen", "1");
        router.push("/auth/login");
    };

    const currentData = slides[currentSlide];

    return (
        <div className="fixed inset-0 bg-[#050505] text-white overflow-hidden flex flex-col">
            {/* Ambient Background Gradient Shift */}
            <motion.div 
                key={currentData.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className={`absolute inset-0 bg-gradient-to-br ${currentData.gradient} opacity-40`}
            />

            {/* Floating Glow Shape */}
            <motion.div
                animate={{
                    scale: [1, 1.15, 0.9, 1],
                    x: [0, 20, -20, 0],
                    y: [0, -20, 20, 0],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className={`absolute -top-20 -right-20 w-80 h-80 rounded-full ${currentData.glowColor} opacity-10 blur-3xl pointer-events-none`}
            />

            <motion.div
                animate={{
                    scale: [1, 0.9, 1.1, 1],
                    x: [0, -30, 30, 0],
                    y: [0, 30, -30, 0],
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className={`absolute -bottom-20 -left-20 w-80 h-80 rounded-full ${currentData.glowColor} opacity-10 blur-3xl pointer-events-none`}
            />

            {/* Skip Button */}
            <div className="relative z-10 flex justify-end p-6">
                <button 
                    onClick={handleSkip}
                    className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md hover:bg-white/10"
                >
                    Atla
                </button>
            </div>

            {/* Main Content Carousel */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 50, scale: 0.92 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -50, scale: 0.92 }}
                        transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                        className="flex flex-col items-center w-full max-w-sm"
                    >
                        {/* Premium Glow Icon Frame */}
                        <div className="w-40 h-40 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mb-10 shadow-2xl backdrop-blur-md relative group">
                            {/* Animated outer border */}
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                                className={`absolute -inset-0.5 rounded-full bg-gradient-to-r ${currentData.bgGradient} opacity-40 blur-[2px]`}
                            />
                            {/* Inner background shield */}
                            <div className="absolute inset-1.5 rounded-full bg-[#09090b] border border-white/5" />
                            
                            {/* Radial Glow */}
                            <div className={`absolute inset-0 rounded-full ${currentData.glowColor} opacity-15 blur-2xl`} />

                            <div className="relative z-10 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-300">
                                {currentData.icon}
                            </div>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70">
                            {currentData.title}
                        </h1>
                        <p className="text-base text-zinc-400 leading-relaxed font-medium px-2">
                            {currentData.description}
                        </p>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom Controls */}
            <div className="relative z-10 p-8 pb-12 flex flex-col items-center w-full">
                {/* Dots Indicator */}
                <div className="flex gap-2.5 mb-8">
                    {slides.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? `w-8 ${currentData.glowColor}` : "w-2 bg-white/20 hover:bg-white/40"}`}
                        />
                    ))}
                </div>

                {/* Next/Finish Button */}
                <button
                    onClick={handleNext}
                    className={`w-full max-w-sm h-14 rounded-full text-white font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-98 shadow-lg ${currentData.shadowColor} bg-gradient-to-r ${currentData.bgGradient}`}
                >
                    {currentSlide === slides.length - 1 ? "Hemen Başla" : "Devam Et"}
                    {currentSlide < slides.length - 1 && <ChevronRight className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
}
