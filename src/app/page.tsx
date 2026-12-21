"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PublicNavbar } from "@/components/PublicNavbar";
import { SEO } from "@/components/SEO";
import { Footer } from "@/components/Footer";

import { useState, useEffect, MouseEvent } from "react";
import {
    ArrowRight,
    ChevronRight,
    Check,
    Play,
    Star,
    ChevronDown,
    Sparkles,
    Zap,
    Shield,
    Command,
    Search,
    Cpu,
    Fingerprint,
    Layers,
    Activity,
    Globe,
    Sun,
    Moon,
    X,
    MessageSquare,
    Clock,
    BarChart,
    Plus,
    Minus,
    Menu,
    Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, Language } from "@/components/LanguageProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { useTheme } from "next-themes";
import { motion, useMotionTemplate, useMotionValue, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { getRandomAvatars } from "@/app/actions/public";
import { cn } from "@/lib/utils";

// --- TRANSLATIONS ---


// --- UTILS ---
function SpotlightCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    return (
        <div
            className={`group relative border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0A0A0A] overflow-hidden ${className}`}
            onMouseMove={handleMouseMove}
        >
            <motion.div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 group-hover:opacity-100"
                style={{
                    background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(139, 92, 246, 0.07),
              transparent 80%
            )
          `,
                }}
            />
            <div className="relative h-full">{children}</div>
        </div>
    );
}

function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);
    if (!mounted) return <div className="w-8 h-8" />;

    return (
        <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors"
        >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-zinc-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
        </button>
    );
}

function MobileOnboardingScreen({
    onLogin,
    onSignup,
}: {
    onLogin: () => void;
    onSignup: () => void;
}) {
    const slides = [
        {
            title: "Twinly'ye Hoş Geldin",
            subtitle: "Yapay Zeka İkizin Artık Cebinde",
            description: "Günlük işlerini, notlarını ve projelerini seninle birlikte yöneten kişisel dijital ikizin Twinly ile tanış.",
            accent: "from-orange-500 to-amber-500",
            icon: <Sparkles className="w-10 h-10 text-white" />
        },
        {
            title: "Kişisel Asistanın",
            subtitle: "Seni her gün daha iyi anlar",
            description: "Twinly, sen kullandıkça alışkanlıklarını öğrenir, iletişim tarzına uyum sağlar ve sana özel çözümler üretir.",
            accent: "from-violet-500 to-fuchsia-500",
            icon: <Brain className="w-10 h-10 text-white" />
        },
        {
            title: "Hızlı İçerik Üretimi",
            subtitle: "Düşüncelerini anında metne dök",
            description: "E-postalarını yanıtla, mesaj taslakları oluştur veya sıfırdan içerik üret. Twinly ile saatler süren işler saniyeler sürer.",
            accent: "from-blue-500 to-cyan-500",
            icon: <Zap className="w-10 h-10 text-white" />
        },
        {
            title: "Güvenli ve Gizli",
            subtitle: "Kontrol tamamen senin elinde",
            description: "Twinly'ye yüklediğin tüm kişisel bilgiler ve belgeler en üst düzey güvenlik standartlarıyla korunur ve şifrelenir.",
            accent: "from-emerald-500 to-teal-500",
            icon: <Shield className="w-10 h-10 text-white" />
        }
    ];
    
    const [currentSlide, setCurrentSlide] = useState(0);
    const slide = slides[currentSlide];
    const isLastSlide = currentSlide === slides.length - 1;

    return (
        <div className="min-h-[100dvh] bg-[#050505] text-white flex flex-col relative overflow-hidden font-sans">
            <SEO
                title="Twinly — Personal AI Digital Twin"
                description="Twinly ile kişisel yapay zeka ikizini oluştur, işlerini otomatikleştir ve çevrimiçi varlığını güçlendir."
                url="/"
                image="/mobilelogo.png"
                keywords={["AI Digital Twin", "personal AI", "productivity", "Twinly"]}
            />
            {/* Background Ambient Glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className={`absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br ${slide.accent} opacity-20 blur-[100px] -translate-y-1/2 translate-x-1/4 rounded-full`}
                    />
                </AnimatePresence>
            </div>

            {/* Content Area */}
            <div className="relative flex-1 flex flex-col justify-end px-6 pb-12 pt-safe z-10">
                {/* Visual / Icon Area */}
                <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            exit={{ scale: 0.5, opacity: 0, rotate: 15 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className={`w-32 h-32 rounded-[32px] bg-gradient-to-tr ${slide.accent} p-1 shadow-2xl relative`}
                        >
                            <div className="absolute inset-0 bg-white/10 rounded-[32px] animate-pulse" />
                            <div className="w-full h-full bg-[#050505]/40 backdrop-blur-md rounded-[28px] flex items-center justify-center border border-white/20">
                                {slide.icon}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Text & Controls Box */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                    
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-4 relative z-10"
                        >
                            <div className="space-y-1">
                                <h2 className="text-2xl font-bold tracking-tight text-white">{slide.title}</h2>
                                <p className="text-sm font-medium text-zinc-400">{slide.subtitle}</p>
                            </div>
                            <p className="text-sm text-zinc-300 leading-relaxed min-h-[60px]">
                                {slide.description}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    {/* Indicators */}
                    <div className="flex items-center gap-2 mt-8 mb-6">
                        {slides.map((_, index) => (
                            <motion.div
                                key={index}
                                className={`h-1.5 rounded-full ${index === currentSlide ? 'bg-white' : 'bg-white/20'}`}
                                animate={{
                                    width: index === currentSlide ? 32 : 12
                                }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            />
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="space-y-4">
                        <Button
                            onClick={isLastSlide ? onLogin : () => setCurrentSlide((s) => s + 1)}
                            className="w-full h-14 rounded-full bg-white text-black font-bold text-base hover:bg-zinc-200 transition-transform active:scale-95"
                        >
                            {isLastSlide ? 'Giriş Yap / Başla' : 'Devam Et'}
                        </Button>
                        
                        <AnimatePresence>
                            {isLastSlide ? (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="text-center"
                                >
                                    <button
                                        type="button"
                                        onClick={onSignup}
                                        className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors"
                                    >
                                        Hesabın yok mu? Kayıt Ol
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-center"
                                >
                                    <button
                                        type="button"
                                        onClick={onLogin}
                                        className="text-sm font-medium text-zinc-500 hover:text-white transition-colors"
                                    >
                                        Atla ve Giriş Yap
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- MAIN COMPONENTS ---

function FloatingNavbar() {
    const { language, setLanguage } = useLanguage();
    const [langOpen, setLangOpen] = useState(false);

    return (
        <PublicNavbar />

    );
}

const floatingAvatars = [
    {
        src: "/avatars/kız1.png",
        name: "Sophia",
        status: "Marketing AI Twin",
        size: "w-12 h-12 md:w-20 md:h-20",
        pos: "left-[5%] top-[10%] md:left-[3%] md:top-[24%]",
        delay: 0,
        duration: 6,
        glow: "from-pink-500/20 to-purple-500/20"
    },
    {
        src: "/avatars/erkek1.png",
        name: "Marcus",
        status: "Support AI Twin",
        size: "w-10 h-10 md:w-18 md:h-18",
        pos: "left-[8%] top-[65%] md:left-[14%] md:top-[58%] hidden sm:flex",
        delay: 1.5,
        duration: 7,
        glow: "from-blue-500/20 to-cyan-500/20"
    },
    {
        src: "/avatars/kız2.png",
        name: "Elena",
        status: "Developer AI Twin",
        size: "w-12 h-12 md:w-22 md:h-22",
        pos: "right-[5%] top-[15%] md:right-[3%] md:top-[26%]",
        delay: 0.8,
        duration: 5.5,
        glow: "from-violet-500/20 to-fuchsia-500/20"
    },
    {
        src: "/avatars/erkek2.png",
        name: "David",
        status: "Analytics AI Twin",
        size: "w-10 h-10 md:w-16 md:h-16",
        pos: "right-[10%] top-[70%] md:right-[15%] md:top-[62%] hidden sm:flex",
        delay: 2.2,
        duration: 8,
        glow: "from-amber-500/20 to-orange-500/20"
    },
    {
        src: "/avatars/kız3.png",
        name: "Amina",
        status: "Product AI Twin",
        size: "w-14 h-14 md:w-18 md:h-18",
        pos: "left-[24%] top-[12%] md:top-[16%] hidden lg:flex",
        delay: 1,
        duration: 6.5,
        glow: "from-emerald-500/20 to-teal-500/20"
    },
    {
        src: "/avatars/erkek3.png",
        name: "Lucas",
        status: "Sales AI Twin",
        size: "w-14 h-14 md:w-18 md:h-18",
        pos: "right-[24%] top-[14%] md:top-[18%] hidden lg:flex",
        delay: 1.8,
        duration: 7.5,
        glow: "from-indigo-500/20 to-blue-500/20"
    }
];

function HeroSection() {
    const { t, tObj } = useLanguage();
    const home = tObj("public.home") || {};
    const heroT = home.hero || {};
    const navT = home.nav || {};

    return (
        <section className="relative pt-48 sm:pt-64 pb-20 md:pt-64 md:pb-32 overflow-hidden bg-zinc-50 dark:bg-[#050505]">
            {/* Added ambient glow for premium look */}
            <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-orange-500/10 to-transparent pointer-events-none" />
            {/* Floating Avatars Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
                {floatingAvatars.map((av, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{
                            opacity: [0, 1, 1, 1],
                            scale: [0.7, 1, 1, 1],
                            y: [0, -12, 0]
                        }}
                        transition={{
                            opacity: { duration: 1.2, delay: index * 0.15 },
                            scale: { duration: 1.2, delay: index * 0.15 },
                            y: {
                                duration: av.duration,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: av.delay
                            }
                        }}
                        className={`absolute ${av.pos} ${av.size} pointer-events-auto group cursor-pointer`}
                    >
                        {/* Glow Behind */}
                        <div className={`absolute -inset-3 bg-gradient-to-tr ${av.glow} rounded-full blur-xl opacity-40 group-hover:opacity-85 transition-opacity duration-300 -z-10`} />

                        {/* Avatar Main Circle */}
                        <div className="relative w-full h-full rounded-full p-[3px] bg-gradient-to-tr from-white/90 via-white/60 to-white/40 dark:from-white/20 dark:via-white/10 dark:to-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] border border-white/30 dark:border-white/10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                            <div className="relative w-full h-full rounded-full overflow-hidden">
                                <img
                                    src={av.src}
                                    alt={av.name}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                />
                            </div>

                            {/* Active Status Pulse Badge */}
                            <span className="absolute bottom-0 right-0 flex h-3.5 w-3.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white dark:border-zinc-950"></span>
                            </span>
                        </div>

                        {/* Beautiful Floating Interactive Tooltip */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-zinc-900/95 dark:bg-white/95 text-white dark:text-zinc-900 px-3 py-1.5 rounded-2xl text-[11px] font-semibold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none scale-75 group-hover:scale-100 border border-white/10 dark:border-zinc-200/10 backdrop-blur-md">
                            <p className="font-bold">{av.name}</p>
                            <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-medium">{av.status}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="relative max-w-5xl mx-auto px-6 text-center z-10">
                <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, type: "spring", stiffness: 80 }}>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 dark:bg-white/5 border border-zinc-200 dark:border-white/10 backdrop-blur-md text-sm text-zinc-600 dark:text-zinc-400 mb-8 hover:scale-105 transition-transform cursor-default shadow-sm">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                        </span>
                        <span className="font-medium">{navT.live}</span>
                    </div>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, type: "spring", stiffness: 80 }}
                    className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-zinc-900 dark:text-white mb-8 leading-[1.1] md:leading-[1.05] lg:leading-[0.95] select-none"
                >
                    <span className="block drop-shadow-sm -mb-2 md:-mb-4">{heroT.title1}</span>
                    <span className="block bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 bg-clip-text text-transparent pb-6 drop-shadow-[0_0_50px_rgba(249,115,22,0.4)] dark:drop-shadow-[0_0_50px_rgba(249,115,22,0.3)]">
                        {heroT.title2}
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, type: "spring", stiffness: 80 }}
                    className="max-w-2xl mx-auto text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed mb-10 font-normal"
                >
                    {heroT.desc}
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3, type: "spring", stiffness: 80 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Link href="/start">
                        <Button className="h-14 px-8 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 text-base font-semibold transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(249,115,22,0.3)]">
                            {heroT.ctaPrimary} <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                    <a href="#how-it-works">
                        <Button variant="outline" className="h-14 px-8 rounded-full border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-900 dark:text-white transition-all backdrop-blur-sm cursor-pointer hover:scale-105">
                            {heroT.ctaSecondary}
                        </Button>
                    </a>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                transition={{ duration: 1.2, delay: 0.4, type: "spring", bounce: 0.4 }}
                className="mt-20 max-w-6xl mx-auto px-4 perspective-[2000px]"
            >
                <Dialog>
                    <DialogTrigger asChild>
                        <motion.div
                            animate={{ y: [0, -15, 0] }}
                            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                            className="relative rounded-[32px] md:rounded-[48px] border border-zinc-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-[#111]/50 backdrop-blur-xl p-2.5 shadow-2xl dark:shadow-orange-900/10 ring-1 ring-zinc-900/5 dark:ring-white/10 cursor-pointer hover:scale-[1.01] transition-transform"
                        >
                            <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/5 to-transparent rounded-[48px] pointer-events-none" />

                            <div className="relative rounded-[24px] md:rounded-[40px] overflow-hidden bg-zinc-100 dark:bg-[#080808] aspect-[16/10] border border-zinc-200 dark:border-white/[0.06] shadow-inner">
                                {/* Light Mode Dashboard */}
                                <div className="block dark:hidden relative w-full h-full">
                                    <Image
                                        src="/images/dashboard-preview-light.png"
                                        alt={heroT.dashboardAlt}
                                        fill
                                        className="object-cover object-top"
                                        priority
                                    />
                                </div>

                                {/* Dark Mode Dashboard */}
                                <div className="hidden dark:block relative w-full h-full">
                                    <Image
                                        src="/images/dashboard-preview-dark.png"
                                        alt={heroT.dashboardAlt}
                                        fill
                                        className="object-cover object-top"
                                        priority
                                    />
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 hover:opacity-100 transition-opacity">
                                    <div className="bg-black/50 text-white px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium">
                                        Click for Mobile View
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </DialogTrigger>
                    <DialogContent className="max-w-[400px] p-0 overflow-hidden border-none bg-transparent shadow-none">
                        <div className="relative w-full aspect-[9/19] rounded-[40px] overflow-hidden border-[8px] border-zinc-900 bg-zinc-950 shadow-2xl">
                            {/* Light Mode Mobile */}
                            <div className="block dark:hidden relative w-full h-full">
                                <Image
                                    src="/images/dashboard-preview-light.png"
                                    alt={heroT.dashboardAlt}
                                    fill
                                    className="object-cover object-left-top"
                                />
                            </div>

                            {/* Dark Mode Mobile */}
                            <div className="hidden dark:block relative w-full h-full">
                                <Image
                                    src="/images/dashboard-preview-dark.png"
                                    alt={heroT.dashboardAlt}
                                    fill
                                    className="object-cover object-left-top"
                                />
                            </div>
                            {/* Mobile Status Bar Simulation */}
                            <div className="absolute top-0 inset-x-0 h-6 bg-black/20 z-10 backdrop-blur-sm" />
                            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-white/20 rounded-full z-10" />
                        </div>
                    </DialogContent>
                </Dialog>
            </motion.div>
        </section>
    );
}

function LogoMarquee() {
    const logos = ["Vercel", "Stripe", "Linear", "Notion", "Supabase", "Prisma", "Raycast", "Figma", "OpenAI", "Anthropic"];
    return (
        <div className="py-24 overflow-hidden relative border-b border-zinc-200 dark:border-white/[0.06] bg-white dark:bg-[#050505]">
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white dark:from-[#050505] to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white dark:from-[#050505] to-transparent z-10" />
            <div className="flex w-full">
                <motion.div
                    animate={{ x: [0, -1000] }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="flex items-center gap-24 whitespace-nowrap"
                >
                    {[...logos, ...logos, ...logos].map((logo, i) => (
                        <span key={i} className="text-2xl font-semibold text-zinc-300 dark:text-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors cursor-default select-none">
                            {logo}
                        </span>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}

function ProblemSection() {
    const { t, tObj } = useLanguage();
    const probT = (tObj("public.home") || {}).problem || {};

    return (
        <section className="py-32 bg-zinc-50 dark:bg-[#050505]">
            <div className="max-w-[1200px] mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">{probT.title}</span>
                </div>

                <div className="grid md:grid-cols-2 gap-8 lg:gap-16 overflow-hidden py-4">
                    {/* The Old Way */}
                    <motion.div 
                        initial={{ opacity: 0, x: -100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                        className="p-8 md:p-12 rounded-[40px] bg-red-50/50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10"
                    >
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400">
                                <X className="w-6 h-6" />
                            </div>
                            <h3 className="text-2xl font-medium text-red-900 dark:text-red-200">{probT.oldWay}</h3>
                        </div>
                        <ul className="space-y-4">
                            {(probT.itemsOld || []).map((item: string, i: number) => (
                                <li key={i} className="flex items-center gap-3 text-red-800/70 dark:text-red-200/60">
                                    <Minus className="w-4 h-4" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* The New Way */}
                    <motion.div 
                        initial={{ opacity: 0, x: 100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.1 }}
                        className="relative p-8 md:p-12 rounded-[40px] bg-white dark:bg-[#0A0A0A] border border-orange-100 dark:border-orange-500/20 shadow-2xl shadow-orange-500/5"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-[40px]" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                                    <Check className="w-6 h-6" />
                                </div>
                                <h3 className="text-2xl font-medium text-zinc-900 dark:text-white">{probT.newWay}</h3>
                            </div>
                            <ul className="space-y-4">
                                {(probT.itemsNew || []).map((item: string, i: number) => (
                                    <li key={i} className="flex items-center gap-3 text-zinc-700 dark:text-zinc-300 font-medium">
                                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

function BentoGridSection() {
    const { t, tObj } = useLanguage();
    const bentoT = (tObj("public.home") || {}).bento || {};
    const [latency, setLatency] = useState(24);
    const [avatars, setAvatars] = useState<{ avatarUrl: string; name: string }[]>([]);

    useEffect(() => {
        async function fetchAvatars() {
            const data = await getRandomAvatars(4);
            setAvatars(data);
        }
        fetchAvatars();

        // Refresh avatars every 10 seconds to show more users
        const interval = setInterval(fetchAvatars, 10000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setLatency(Math.floor(Math.random() * (45 - 15 + 1) + 15));
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="py-32 bg-white dark:bg-[#050505] relative z-10 border-t border-zinc-200 dark:border-white/[0.06]">
            <div className="max-w-[1200px] mx-auto px-6">
                <div className="mb-24 md:text-center max-w-3xl mx-auto">
                    <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-8 text-zinc-900 dark:text-white">
                        {bentoT.title}
                    </h2>
                    <p className="text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {bentoT.desc}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden py-4">
                    <motion.div
                        initial={{ opacity: 0, x: -100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                        className="md:col-span-2 h-full"
                    >
                        <SpotlightCard className="rounded-[40px] p-10 min-h-[440px] flex flex-col justify-between h-full">
                            <div className="relative z-10">
                                <div className="w-14 h-14 rounded-2xl bg-zinc-900 dark:bg-white flex items-center justify-center mb-8 shadow-xl">
                                    <Cpu className="w-7 h-7 text-white dark:text-black" />
                                </div>
                                <h3 className="text-3xl font-medium text-zinc-900 dark:text-white mb-4">
                                    {bentoT.cards?.core?.title}
                                </h3>
                                <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-md leading-relaxed">
                                    {bentoT.cards?.core?.desc}
                                </p>
                            </div>
                            <div className="absolute right-0 bottom-0 w-80 h-80 bg-gradient-to-br from-orange-500/20 to-transparent blur-3xl rounded-full pointer-events-none" />
                            <div className="mt-8 relative h-32 w-full bg-zinc-100 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5 overflow-hidden flex items-center justify-center">
                                <div className="font-mono text-xs text-orange-500 bg-orange-500/10 px-3 py-1 rounded-full animate-pulse">
                                    {bentoT.cards?.core?.status}
                                </div>
                            </div>
                        </SpotlightCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.1 }}
                        className="md:col-span-1 h-full"
                    >
                        <SpotlightCard className="rounded-[40px] p-10 flex flex-col h-full">
                            <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-white/10 flex items-center justify-center mb-8">
                                <Fingerprint className="w-7 h-7 text-zinc-900 dark:text-white" />
                            </div>
                            <h3 className="text-2xl font-medium text-zinc-900 dark:text-white mb-4">
                                {bentoT.cards?.voice?.title}
                            </h3>
                            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
                                {bentoT.cards?.voice?.desc}
                            </p>
                            <div className="mt-auto flex gap-1 items-end h-24 justify-center pb-4">
                                {[4, 8, 3, 12, 5, 7, 3, 6, 4, 10, 2, 5].map((h, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ scaleY: 0.1, originY: 1 }}
                                        animate={{ scaleY: [0.1, (h * 3) / 36, 0.1] }}
                                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
                                        className="w-1.5 h-12 bg-zinc-900 dark:bg-white rounded-full opacity-80"
                                    />
                                ))}
                            </div>
                        </SpotlightCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.2 }}
                        className="md:col-span-3 group relative overflow-hidden rounded-[40px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-1 md:p-10 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/5"
                    >
                        <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">

                            {/* --- SOL İÇERİK --- */}
                            <div className="flex-1 space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider">
                                    <Globe className="w-3.5 h-3.5" />
                                    {bentoT.cards?.speed?.badge}
                                </div>

                                <h3 className="text-4xl font-bold text-zinc-900 dark:text-white leading-tight">
                                    {bentoT.cards?.speed?.title}
                                </h3>

                                <p className="text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed">
                                    {bentoT.cards?.speed?.desc}
                                </p>

                                <div className="flex items-center gap-6 pt-2">
                                    <div className="flex -space-x-3">
                                        {avatars.length > 0 ? (
                                            avatars.map((avatar, i) => (
                                                <motion.div
                                                    key={i}
                                                    whileHover={{ y: -4, zIndex: 10 }}
                                                    className="relative w-12 h-12 rounded-full border-2 border-white dark:border-zinc-900 shadow-sm cursor-pointer overflow-hidden bg-zinc-100 dark:bg-zinc-800"
                                                >
                                                    <img
                                                        src={avatar.avatarUrl}
                                                        alt={avatar.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatar.name}`;
                                                        }}
                                                    />
                                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-zinc-900 rounded-full" />
                                                </motion.div>
                                            ))
                                        ) : (
                                            [1, 2, 3, 4].map((i) => (
                                                <motion.div
                                                    key={i}
                                                    whileHover={{ y: -4, zIndex: 10 }}
                                                    className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700 border-2 border-white dark:border-zinc-900 shadow-sm cursor-pointer"
                                                />
                                            ))
                                        )}
                                    </div>
                                    <div className="h-8 w-[1px] bg-zinc-200 dark:bg-zinc-800" /> {/* Ayırıcı çizgi */}
                                    <span className="text-xs md:text-sm font-medium text-zinc-500 bg-zinc-100 dark:bg-zinc-800/50 px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-white/5 leading-relaxed shadow-sm">
                                        {t("public.home.bento.cards.speed.trust", { count: "2,000+" })}
                                    </span>
                                </div>
                            </div>

                            {/* --- SAĞ GÖRSEL (GRAFİK) --- */}
                            <div className="flex-1 w-full relative group/graph">
                                {/* Arka plan parlaması */}
                                <div className="absolute inset-0 bg-orange-500/20 blur-[100px] rounded-full group-hover/graph:bg-orange-500/30 transition-colors duration-700" />

                                <div className="relative bg-white/50 dark:bg-[#0A0A0A]/80 backdrop-blur-xl rounded-[40px] p-8 border border-zinc-200 dark:border-white/10 shadow-2xl overflow-hidden">
                                    <div className="flex justify-between items-center mb-8">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Global Network</p>
                                            <h4 className="text-sm font-bold dark:text-white">Edge Latency</h4>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-2xl font-mono font-bold text-emerald-500 tabular-nums">{latency}ms</span>
                                            <span className="text-[10px] text-emerald-500/50 font-medium">99.9% Optimal</span>
                                        </div>
                                    </div>

                                    {/* Grafik Çubukları */}
                                    <div className="h-40 flex items-end gap-[3px]">
                                        {Array.from({ length: 40 }).map((_, i) => {
                                            const randomScale = 0.2 + Math.random() * 0.8;
                                            return (
                                                <motion.div
                                                    key={i}
                                                    initial={{ scaleY: 0.2, originY: 1 }}
                                                    animate={{
                                                        scaleY: [0.2, randomScale, 0.2],
                                                    }}
                                                    transition={{
                                                        repeat: Infinity,
                                                        duration: 1.5 + Math.random(),
                                                        delay: i * 0.05,
                                                        ease: "easeInOut"
                                                    }}
                                                    className={`flex-1 h-full rounded-t-full transition-colors duration-300 ${i > 25 && i < 35
                                                        ? "bg-orange-500 dark:bg-orange-400"
                                                        : "bg-zinc-200 dark:bg-zinc-800 group-hover/graph:bg-zinc-300 dark:group-hover/graph:bg-zinc-700"
                                                        }`}
                                                />
                                            );
                                        })}
                                    </div>

                                    {/* Alt Grid Çizgileri */}
                                    <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:20px_20px]" />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

// --- USE CASES (HOVER TO REVEAL) ---
function UseCases() {
    const { t, tObj } = useLanguage();
    const useCasesT = (tObj("public.home") || {}).tabs || {};
    const [activeTab, setActiveTab] = useState("founders");

    return (
        <section id="usecases" className="py-32 bg-zinc-50 dark:bg-[#050505] border-t border-zinc-200 dark:border-white/[0.06]">
            <div className="max-w-[1200px] mx-auto px-6">
                <h2 className="text-4xl md:text-5xl font-medium text-center mb-12 text-zinc-900 dark:text-white">
                    {useCasesT.title}
                </h2>

                <motion.div 
                    initial={{ opacity: 0, y: -50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                    className="flex justify-center mb-16"
                >
                    <div className="inline-flex bg-white dark:bg-white/5 p-1.5 rounded-full border border-zinc-200 dark:border-white/10 shadow-sm">
                        {(useCasesT.options || []).map((tab: { id: string; label: string }) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === tab.id
                                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30 transform scale-105"
                                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                    className="relative min-h-[400px]"
                >
                    {/* Ambient background glow for UseCases */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />
                    
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="bg-white/90 dark:bg-[#0A0A0A]/90 backdrop-blur-xl rounded-[48px] border border-zinc-200 dark:border-white/[0.06] p-8 md:p-12 overflow-hidden relative shadow-2xl shadow-zinc-200/50 dark:shadow-black/50 flex flex-col items-center justify-center text-center"
                        >
                            <div className="flex flex-col items-center max-w-3xl relative z-10">
                                <div className="w-16 h-16 rounded-full bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center mb-8 border border-orange-100 dark:border-orange-500/20">
                                    {activeTab === 'founders' && <BarChart className="w-8 h-8 text-orange-500 dark:text-orange-400" />}
                                    {activeTab === 'creators' && <MessageSquare className="w-8 h-8 text-amber-500 dark:text-amber-400" />}
                                    {activeTab === 'execs' && <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-500" />}
                                </div>
                                <h3 className="text-3xl md:text-4xl font-medium text-zinc-900 dark:text-white mb-6 leading-tight">
                                    {/* @ts-ignore */}
                                    {useCasesT.content?.[activeTab]?.title}
                                </h3>
                                <p className="text-xl text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                                    {/* @ts-ignore */}
                                    {useCasesT.content?.[activeTab]?.desc}
                                </p>
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 text-zinc-900 dark:text-white rounded-xl font-mono text-sm font-semibold">
                                    <Sparkles className="w-4 h-4 text-orange-500" />
                                    {/* @ts-ignore */}
                                    {useCasesT.content?.[activeTab]?.stat}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>
        </section>
    );
}



function CommandSection() {
    const { t, tObj } = useLanguage();
    const cmdT = (tObj("public.home") || {}).command || {};
    return (
        <section className="py-32 bg-white dark:bg-[#050505] border-t border-zinc-200 dark:border-white/[0.06]">
            <div className="max-w-[1000px] mx-auto px-6 text-center">
                <motion.div 
                    initial={{ opacity: 0, y: -50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                    className="inline-flex items-center justify-center w-20 h-20 rounded-[28px] bg-orange-100 dark:bg-orange-500/10 mb-10 shadow-inner"
                >
                    <Command className="w-10 h-10 text-orange-600 dark:text-orange-400" />
                </motion.div>
                <motion.h2 
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.1 }}
                    className="text-5xl md:text-7xl font-medium tracking-tight mb-8 text-zinc-900 dark:text-white"
                >
                    {cmdT.title}
                </motion.h2>
                <motion.p 
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.2 }}
                    className="text-xl text-zinc-600 dark:text-zinc-400 mb-16 max-w-2xl mx-auto"
                >
                    {cmdT.desc}
                </motion.p>

                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: 0.3 }}
                    className="relative group perspective-[1000px]"
                >
                    <div className="absolute -inset-10 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 blur-3xl opacity-50 group-hover:opacity-75 transition-opacity" />

                    <div className="relative bg-white dark:bg-[#111] rounded-[32px] border border-zinc-200 dark:border-white/[0.1] shadow-2xl overflow-hidden max-w-2xl mx-auto text-left transform transition-transform group-hover:rotate-x-2">
                        <div className="flex items-center gap-4 px-6 py-5 border-b border-zinc-100 dark:border-white/[0.06]">
                            <Search className="w-5 h-5 text-zinc-400" />
                            <span className="text-xl text-zinc-400 font-light">{cmdT.placeholder}</span>
                            <div className="ml-auto px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/10 text-xs text-zinc-500 font-medium">{cmdT.esc}</div>
                        </div>
                        <div className="p-3 space-y-2">
                            {(cmdT.actions || []).map((item: string, i: number) => (
                                <div key={i} className={`flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer ${i === 0 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5'}`}>
                                    <div className="flex items-center gap-3">
                                        <Sparkles className={`w-4 h-4 ${i === 0 ? 'text-white' : 'text-zinc-400'}`} />
                                        <span className="font-medium">{item}</span>
                                    </div>
                                    {i === 0 && <span className="text-xs bg-white/20 px-2.5 py-1 rounded-xl">↵</span>}
                                </div>
                            ))}
                        </div>
                        <div className="px-6 py-3 bg-zinc-50 dark:bg-white/[0.02] border-t border-zinc-100 dark:border-white/[0.06] flex items-center gap-4 text-xs text-zinc-500">
                            <div className="flex items-center gap-1.5"><Command className="w-3 h-3" /> <span>{cmdT.footer?.actions}</span></div>
                            <div className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> <span>{cmdT.footer?.search}</span></div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

function FAQ() {
    const { t, tObj } = useLanguage();
    const faqT = (tObj("public.home") || {}).faq || {};
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="py-32 bg-zinc-50 dark:bg-[#050505] relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="max-w-[800px] mx-auto px-6 relative z-10">
                <div className="text-center mb-16">
                    <span className="text-sm font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-3 block">
                        FAQ
                    </span>
                    <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-zinc-900 dark:text-white">
                        {faqT.title}
                    </h2>
                </div>
                
                <div className="space-y-4">
                    {(faqT.items || []).map((item: { q: string; a: string }, i: number) => {
                        const isOpen = openIndex === i;
                        return (
                            <motion.div
                                initial={{ opacity: 0, x: i % 2 === 0 ? -100 : 100 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.8, type: "spring", bounce: 0.4, delay: i * 0.1 }}
                                key={i}
                            >
                                <div
                                    onClick={() => setOpenIndex(isOpen ? null : i)}
                                    className={cn(
                                        "p-6 md:p-8 rounded-[32px] border cursor-pointer transition-all duration-300 relative overflow-hidden group",
                                        isOpen 
                                            ? "bg-white dark:bg-[#111] border-orange-500/30 shadow-[0_0_40px_-15px_rgba(249,115,22,0.15)]"
                                            : "bg-white/50 dark:bg-[#0A0A0A]/50 border-zinc-200 dark:border-white/[0.06] hover:bg-white dark:hover:bg-[#111] hover:border-zinc-300 dark:hover:border-white/20 hover:shadow-lg"
                                    )}
                                >
                                    {/* Inner glow when open */}
                                    {isOpen && (
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[60px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/4" />
                                    )}
                                    
                                    <div className="flex justify-between items-center relative z-10">
                                        <h3 className={cn(
                                            "text-lg md:text-xl font-medium transition-colors duration-300 pr-8",
                                            isOpen 
                                                ? "text-orange-600 dark:text-orange-400" 
                                                : "text-zinc-900 dark:text-white group-hover:text-zinc-600 dark:group-hover:text-zinc-300"
                                        )}>
                                            {item.q}
                                        </h3>
                                        
                                        <div className={cn(
                                            "flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 shrink-0",
                                            isOpen 
                                                ? "bg-orange-100 dark:bg-orange-500/20 rotate-180" 
                                                : "bg-zinc-100 dark:bg-zinc-800/80 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700"
                                        )}>
                                            {isOpen ? (
                                                <Minus className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                            ) : (
                                                <Plus className="w-5 h-5 text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200" />
                                            )}
                                        </div>
                                    </div>
                                    
                                    <AnimatePresence>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                                className="overflow-hidden relative z-10"
                                            >
                                                <p className="pt-6 text-zinc-600 dark:text-zinc-400 leading-relaxed text-base md:text-lg">
                                                    {item.a}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function CTA() {
    const { t, tObj } = useLanguage();
    const ctaT = (tObj("public.home") || {}).cta || {};

    return (
        <section className="py-40 relative overflow-hidden bg-zinc-900 dark:bg-black">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] opacity-20" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/30 blur-[150px] rounded-full pointer-events-none" />

            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
                <h2 className="text-6xl md:text-8xl font-medium tracking-tight text-white mb-8">
                    {ctaT.title}
                </h2>
                <p className="text-xl text-zinc-400 mb-12 max-w-lg mx-auto leading-relaxed">
                    {ctaT.desc}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                    <Link href="/signup" className="w-full sm:w-auto">
                        <Button className="w-full sm:w-auto h-16 px-12 rounded-full bg-white text-black hover:bg-zinc-200 text-lg font-semibold transition-transform hover:scale-105">
                            {ctaT.btn}
                        </Button>
                    </Link>
                    <Link href="/contact" className="text-white hover:text-zinc-300 transition-colors flex items-center gap-2 font-medium">
                        {ctaT.sales} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}



function HowItWorksSection() {
    const { language } = useLanguage();

    const title = language === 'tr' ? "Nasıl Çalışır?" : "How It Works";
    const subtitle = language === 'tr' ? "Yapay zeka ikizinizi dakikalar içinde hazırlayın" : "Launch your AI digital twin in minutes, not months";

    const steps = language === 'tr' ? [
        {
            step: "01",
            title: "Bilginizi Eğitin",
            desc: "Blog yazıları, PDF'ler, sosyal medya gönderileri veya dökümanlarınızı yükleyin. AI ikiziniz sizin uzmanlığınızı anında öğrenir.",
            color: "from-blue-600 to-indigo-600 shadow-blue-500/20"
        },
        {
            step: "02",
            title: "Sesinizi Klonlayın",
            desc: "Yalnızca 10 saniyelik bir ses kaydı sağlayarak AI ikizinizin sizin tonlamanız ve duygusal vurgularınızla konuşmasını sağlayın.",
            color: "from-violet-600 to-fuchsia-600 shadow-violet-500/20"
        },
        {
            step: "03",
            title: "7/24 Canlıya Alın",
            desc: "İkizinizi edge sunucularımızda yayınlayın. Siz uyurken bile ziyaretçilerinizle etkileşime girsin ve lead toplasın.",
            color: "from-emerald-600 to-teal-600 shadow-emerald-500/20"
        }
    ] : [
        {
            step: "01",
            title: "Train Your Brain",
            desc: "Upload blog posts, PDFs, social media updates, or docs. Your AI twin learns your expert knowledge instantly.",
            color: "from-blue-600 to-indigo-600 shadow-blue-500/20"
        },
        {
            step: "02",
            title: "Clone Your Voice",
            desc: "Provide a simple 10-second voice sample to clone your voice with human-like intonation and emotion.",
            color: "from-violet-600 to-fuchsia-600 shadow-violet-500/20"
        },
        {
            step: "03",
            title: "Deploy 24/7",
            desc: "Publish your AI twin to our high-speed edge nodes. It interacts with your audience and captures leads while you sleep.",
            color: "from-emerald-600 to-teal-600 shadow-emerald-500/20"
        }
    ];

    return (
        <section id="how-it-works" className="py-32 bg-white dark:bg-[#050505] relative z-10 border-t border-zinc-200 dark:border-white/[0.06] scroll-mt-24">
            <div className="max-w-[1200px] mx-auto px-6">
                <div className="mb-24 text-center max-w-3xl mx-auto">
                    <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {language === 'tr' ? 'Adım Adım Süreç' : 'Step-by-step process'}
                    </span>
                    <h2 className="text-4xl md:text-6xl font-medium tracking-tight mt-3 mb-6 text-zinc-900 dark:text-white">
                        {title}
                    </h2>
                    <p className="text-lg md:text-xl text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                        {subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
                    {/* Connecting lines for desktop */}
                    <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-[1px] bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent -translate-y-12 z-0" />

                    {steps.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.15 }}
                            className="relative z-10 flex flex-col items-center text-center group"
                        >
                            {/* Step Badge Circle */}
                            <div className={cn(
                                "w-16 h-16 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-black text-xl shadow-xl transition-transform duration-300 group-hover:scale-110",
                                item.color
                            )}>
                                {item.step}
                            </div>

                            <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-8 mb-4 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200">
                                {item.title}
                            </h3>

                            <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
                                {item.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function HomeContent() {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-white font-sans antialiased selection:bg-violet-500/30">
            <PublicNavbar />
            <HeroSection />
            <LogoMarquee />
            <ProblemSection />
            <HowItWorksSection />
            <BentoGridSection />
            <UseCases />
            <CommandSection />
            <FAQ />
            <CTA />
            <Footer />
        </div>
    );
}


export default function Home() {
    const router = useRouter();
    const [isNative, setIsNative] = useState<boolean | null>(null);
    const [platformChecked, setPlatformChecked] = useState(false);
    const [isProbablyMobile, setIsProbablyMobile] = useState(false);
    const [showMobileOnboarding, setShowMobileOnboarding] = useState(false);

    useEffect(() => {
        // Dinamik olarak Capacitor import ediyoruz (Server Side Rendering'de hata vermemesi için)
        // quick UA heuristic to avoid flashing the site on mobile apps
        try {
            setIsProbablyMobile(/Android|iPhone|iPad|iPod/.test(navigator.userAgent));
        } catch (e) {
            setIsProbablyMobile(false);
        }

        import("@capacitor/core").then(({ Capacitor }) => {
            const isMobile = Capacitor.isNativePlatform();
            setIsNative(isMobile);
            if (isMobile) {
                const seenOnboarding = localStorage.getItem("twinly_mobile_onboarding_seen");
                if (seenOnboarding !== "1") {
                    setShowMobileOnboarding(true);
                    setPlatformChecked(true);
                    return;
                }
                router.replace("/auth/login");
            }
            setPlatformChecked(true);
        }).catch(() => {
            setIsNative(false);
            setPlatformChecked(true);
        });
    }, [router]);

    const handleMobileLogin = () => {
        localStorage.setItem("twinly_mobile_onboarding_seen", "1");
        router.push("/auth/signin?callbackUrl=/dashboard");
    };

    const handleMobileSignup = () => {
        localStorage.setItem("twinly_mobile_onboarding_seen", "1");
        router.push("/auth/signup?callbackUrl=/dashboard");
    };

    if (!platformChecked && isProbablyMobile) {
        // show a compact branded splash while we detect platform to avoid flashing the full site
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <img src="/mobilelogo.png" alt="Twinly" className="w-24 h-24 object-contain" />
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500" />
                </div>
            </div>
        );
    }

    if (isNative === true) {
        if (showMobileOnboarding) {
            router.replace("/tour");
        } else {
            router.replace("/auth/login");
        }
        
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <LanguageProvider>
            <HomeContent />
        </LanguageProvider>
    );
}
