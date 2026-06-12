"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Sparkles, Brain, TrendingUp } from "lucide-react";

const slides = [
    {
        id: 1,
        title: "Twinly'e Hoşgeldin",
        description: "Yapay zeka ile kendini klonla, müşterilerinle 7/24 kesintisiz iletişim kur.",
        icon: <Sparkles className="w-20 h-20 text-orange-500" />,
        gradient: "from-orange-500/20 to-amber-500/5",
    },
    {
        id: 2,
        title: "Kendi Dijital İkizin",
        description: "Özel eğitilmiş yapay zekan, sesini ve tarzını öğrenip senin yerine profesyonelce yanıt versin.",
        icon: <Brain className="w-20 h-20 text-violet-500" />,
        gradient: "from-violet-500/20 to-fuchsia-500/5",
    },
    {
        id: 3,
        title: "Daha Fazla Kazanç",
        description: "Gelen talepleri anında satışa dönüştür. Sen uyurken bile işin büyümeye devam etsin.",
        icon: <TrendingUp className="w-20 h-20 text-emerald-500" />,
        gradient: "from-emerald-500/20 to-teal-500/5",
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
            {/* Ambient Background */}
            <motion.div 
                key={currentData.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                className={\`absolute inset-0 bg-gradient-to-br \${currentData.gradient} opacity-50\`}
            />

            {/* Skip Button */}
            <div className="relative z-10 flex justify-end p-6">
                <button 
                    onClick={handleSkip}
                    className="text-sm font-semibold text-zinc-400 hover:text-white transition"
                >
                    Atla
                </button>
            </div>

            {/* Main Content Carousel */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -50, scale: 0.9 }}
                        transition={{ duration: 0.5, type: "spring", bounce: 0.3 }}
                        className="flex flex-col items-center w-full max-w-sm"
                    >
                        <div className="w-40 h-40 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-10 shadow-2xl backdrop-blur-sm relative">
                            {/* Inner glow effect */}
                            <div className="absolute inset-0 rounded-full bg-current opacity-20 blur-2xl" />
                            {currentData.icon}
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70">
                            {currentData.title}
                        </h1>
                        <p className="text-lg text-zinc-400 leading-relaxed font-medium">
                            {currentData.description}
                        </p>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom Controls */}
            <div className="relative z-10 p-8 pb-12 flex flex-col items-center">
                {/* Dots Indicator */}
                <div className="flex gap-2 mb-8">
                    {slides.map((_, idx) => (
                        <div 
                            key={idx}
                            className={\`h-1.5 rounded-full transition-all duration-300 \${idx === currentSlide ? "w-8 bg-white" : "w-2 bg-white/20"}\`}
                        />
                    ))}
                </div>

                {/* Next/Finish Button */}
                <button
                    onClick={handleNext}
                    className="w-full max-w-sm h-14 rounded-full bg-white text-black font-bold text-lg flex items-center justify-center gap-2 hover:bg-zinc-200 transition-transform active:scale-95 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]"
                >
                    {currentSlide === slides.length - 1 ? "Hemen Başla" : "Devam Et"}
                    {currentSlide < slides.length - 1 && <ChevronRight className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
}
