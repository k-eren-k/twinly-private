"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageCircle, X, Sparkles, Star, Zap } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link {
    title: string;
    url: string;
    icon?: string;
}

interface ProfileData {
    name: string;
    username: string;
    headline: string | null;
    bio: string | null;
    avatarUrl: string | null;
    links: Link[];
    skills: string[];
    theme?: string;
    parsedWidgetSettings?: WidgetSettings;
    products?: Product[];
}

export function NoirLux({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Italiana&family=Manrope:wght@200;300;400;500;600&display=swap');
                
                .font-luxury { font-family: 'Italiana', serif; }
                .font-body { font-family: 'Manrope', sans-serif; }

                .grain-overlay {
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.07'/%3E%3C/svg%3E");
                }
                
                .text-stroke-lux {
                    -webkit-text-stroke: 1px rgba(255,255,255,0.3);
                    color: transparent;
                    transition: all 0.5s ease;
                }
                .text-stroke-lux:hover {
                    -webkit-text-stroke: 0px;
                    color: white;
                }
                
                @keyframes float-slow {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-15px) rotate(2deg); }
                }

                @keyframes reveal-up {
                    from { transform: translateY(50px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }

                .animate-reveal {
                    animation: reveal-up 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }

                .lux-card {
                    background: rgba(255,255,255,0.03);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255,255,255,0.05);
                    transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
                }
                .lux-card:hover {
                    background: rgba(255,255,255,0.08);
                    border-color: rgba(255,255,255,0.2);
                    transform: translateY(-5px);
                }

                /* ───────────────────────────────────────────
                   CHAT DRAWER — iç layout düzeltmesi
                   ChatInterface kök div'ini flex col yap,
                   mesaj alanı scroll etsin, input altta sabit
                ─────────────────────────────────────────── */
                .noirlux-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .noirlux-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                /* Mesaj scroll alanı */
                .noirlux-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .noirlux-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                /* Input alanı — altta sabit */
                .noirlux-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div suppressHydrationWarning className="min-h-screen w-full bg-[#050505] text-[#e0e0e0] font-body selection:bg-white selection:text-black relative overflow-clip">

                {/* AMBIENT BACKGROUND */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-o-neutral-950" />
                    <div
                        className="absolute w-[800px] h-[800px] bg-white/3 rounded-full blur-[120px] transition-transform duration-700 ease-out will-change-transform mix-blend-screen"
                        style={{ transform: `translate(${mousePos.x - 400}px, ${mousePos.y - 400}px)` }}
                    />
                    <div className="absolute inset-0 grain-overlay opacity-50 mix-blend-overlay" />
                </div>

                {/* NAVIGATION */}
                <nav className={`fixed top-0 w-full z-40 px-8 py-6 flex justify-between items-center transition-all duration-500 ${scrolled ? 'bg-black/50 backdrop-blur-md border-b border-white/5' : ''}`}>
                    <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-white fill-white animate-pulse" />
                        <span className="font-luxury font-bold text-2xl tracking-tighter">NOIR LUX.</span>
                    </div>
                    <div className="flex gap-6 items-center">
                        <span className="text-[10px] uppercase tracking-[0.3em] opacity-60 hidden md:block">Premium Edition</span>
                        <ThemeToggle />
                    </div>
                </nav>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 min-h-screen">

                    {/* LEFT: STICKY IDENTITY */}
                    <div className="lg:col-span-5 relative p-8 md:p-16 flex flex-col justify-center min-h-[60vh] lg:h-screen lg:sticky lg:top-0 border-b lg:border-b-0 lg:border-r border-white/5 bg-gradient-to-br from-white/5 to-transparent">
                        <div className="space-y-10 animate-reveal" style={{ animationDelay: '0.1s' }}>
                            <div className="relative inline-block group cursor-pointer w-fit">
                                <div className="absolute -inset-6 border border-white/5 rounded-full scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-1000 ease-out" />
                                <div className="absolute -inset-1 border border-white/20 rounded-full scale-100 group-hover:scale-105 transition-all duration-700" />
                                <Avatar className="w-40 h-40 rounded-full ring-1 ring-white/10 grayscale contrast-125 group-hover:grayscale-0 transition-all duration-700 shadow-2xl">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                    <AvatarFallback className="bg-[#111] text-white font-luxury text-4xl">N</AvatarFallback>
                                </Avatar>
                                <div className="absolute bottom-0 right-0 bg-white text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg transform group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">
                                    Pro
                                </div>
                            </div>

                            <div>
                                <h1 className="font-luxury text-6xl md:text-8xl font-normal leading-[0.9] tracking-tight mix-blend-overlay opacity-90">
                                    {profile.name.split(' ')[0]}
                                    <span className="block text-stroke-lux opacity-70 ml-12">{profile.name.split(' ').slice(1).join(' ')}</span>
                                </h1>
                            </div>

                            <p className="max-w-md text-xl md:text-2xl text-o-zinc-400 font-extralight leading-relaxed border-l border-white/20 pl-6 italic">
                                "{profile.headline || "Redefining the digital landscape with premium aesthetics."}"
                            </p>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    className="bg-white text-black hover:bg-o-zinc-200 rounded-none px-8 py-6 uppercase tracking-[0.2em] text-xs font-bold transition-transform hover:-translate-y-1"
                                >
                                    Book Session
                                </Button>
                                <div className="px-6 py-3 border border-white/10 text-xs uppercase tracking-widest flex items-center gap-2 text-o-zinc-400">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-o-emerald-500"></span>
                                    </span>
                                    Online Now
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: SCROLLING CONTENT */}
                    <div className="lg:col-span-7 p-8 md:p-20 flex flex-col gap-32">

                        <section className="pt-10 lg:pt-32 animate-reveal" style={{ animationDelay: '0.3s' }}>
                            <div className="flex items-center gap-4 mb-10 opacity-50">
                                <span className="h-px w-12 bg-white"></span>
                                <span className="text-xs font-bold uppercase tracking-[0.3em]">The Narrative</span>
                            </div>
                            {profile.bio && (
                                <p className="text-2xl md:text-4xl font-light leading-snug text-o-zinc-300 font-luxury pb-12">
                                    {profile.bio}
                                </p>
                            )}
                        </section>

                        <section className="animate-reveal" style={{ animationDelay: '0.5s' }}>
                            <div className="flex items-center gap-4 mb-10 opacity-50">
                                <span className="h-px w-12 bg-white"></span>
                                <span className="text-xs font-bold uppercase tracking-[0.3em]">Selected Works</span>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="lux-card group p-8 flex items-center justify-between relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                        <div className="relative z-10 flex items-baseline gap-6">
                                            <span className="font-luxury text-2xl text-white/30 group-hover:text-white transition-colors">
                                                {(i + 1).toString().padStart(2, '0')}
                                            </span>
                                            <div>
                                                <h3 className="text-3xl font-luxury text-white group-hover:translate-x-2 transition-transform duration-500">
                                                    {link.title}
                                                </h3>
                                                <p className="text-xs uppercase tracking-widest text-o-zinc-500 mt-1 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                                    Visit Link
                                                </p>
                                            </div>
                                        </div>
                                        <div className="relative z-10 border border-white/20 rounded-full p-3 group-hover:bg-white group-hover:text-black transition-all duration-300">
                                            <ArrowUpRight className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
                                        </div>
                                    </a>
                                ))}
                            </div>

                            {profile.parsedWidgetSettings && (
                                <div className="mt-12">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="noirlux"
                                    />
                                </div>
                            )}
                        </section>

                        <section className="pb-32 animate-reveal" style={{ animationDelay: '0.7s' }}>
                            <div className="flex items-center gap-4 mb-10 opacity-50">
                                <span className="h-px w-12 bg-white"></span>
                                <span className="text-xs font-bold uppercase tracking-[0.3em]">Expertise</span>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {profile.skills.map((skill, i) => (
                                    <div key={i} className="lux-card px-8 py-4 rounded-full text-sm uppercase tracking-widest flex items-center gap-3 group cursor-default">
                                        <div className="w-1.5 h-1.5 bg-o-zinc-600 rounded-full group-hover:bg-white transition-colors" />
                                        {skill}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>

                {/* FLOATING FAB */}
                <div className="fixed bottom-10 right-10 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`h-20 w-20 rounded-full backdrop-blur-xl shadow-2xl transition-all duration-500 flex items-center justify-center border border-white/10 ${isChatOpen
                                ? 'bg-white text-black rotate-90 scale-110'
                                : 'bg-black/40 text-white hover:scale-110 hover:bg-white hover:text-black'
                            }`}
                    >
                        {isChatOpen ? <X className="w-8 h-8" /> : <MessageCircle className="w-8 h-8" />}
                    </Button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT DRAWER — Tamamen yeniden yazıldı

                    Mobil  : full width, ekranın alt %85'i
                    Desktop: sağda sabit panel, 500×700px

                    Yapı:
                    [Drawer]  flex flex-col, overflow-hidden
                      ├── [Header]      flex-shrink-0
                      └── [Chat Body]   flex-1 min-h-0
                            └── noirlux-chat-body (CSS override)
                                  ├── Mesajlar  flex-1, scroll
                                  └── Input     flex-shrink-0
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 transition-opacity duration-500"
                            onClick={() => setIsChatOpen(false)}
                        />

                        <div className="fixed z-50 flex flex-col overflow-hidden
                            animate-in slide-in-from-bottom-8 duration-500
                            bottom-0 left-0 right-0 h-[85vh] rounded-t-[2rem]
                            md:bottom-12 md:right-32 md:left-auto md:w-[500px] md:h-[700px] md:rounded-3xl
                            bg-[#080808] border border-white/10
                            shadow-[0_0_100px_rgba(0,0,0,0.8)]
                        ">
                            {/* Header — flex-shrink-0, her zaman üstte */}
                            <div className="flex-shrink-0 p-6 md:p-8 border-b border-white/5 bg-[#0c0c0c] flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                                            <Sparkles className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#0c0c0c] rounded-full" />
                                    </div>
                                    <div>
                                        <span className="font-luxury font-bold text-xl tracking-wide text-white block leading-none mb-1">Noir AI</span>
                                        <span className="text-[10px] uppercase tracking-widest text-o-zinc-500">Premium Concierge</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-o-zinc-500 hover:text-white hover:border-white/30 transition-all"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Chat Body
                                flex-1 min-h-0 → header dışındaki tüm yüksekliği doldurur
                                noirlux-chat-body → mesaj scroll + input sticky CSS override
                            */}
                            <div className="flex-1 min-h-0 bg-[#050505] relative noirlux-chat-body">
                                <div className="absolute inset-0 grain-overlay opacity-30 pointer-events-none z-0" />
                                <WidgetThemeProvider themeName="noirlux">
                                    <ChatInterface
                                        username={profile.username}
                                        userName={profile.name}
                                        avatarUrl={profile.avatarUrl || undefined}
                                        onBookingIntent={() => {
                                            setIsChatOpen(false);
                                            setShowBooking(true);
                                        }}
                                        transparent={true}
                                    />
                                </WidgetThemeProvider>
                            </div>
                        </div>
                    </>
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="bottom-6" />
            </div>
        </SessionProvider>
    );
}
