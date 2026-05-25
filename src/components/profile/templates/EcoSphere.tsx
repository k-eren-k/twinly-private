"use client";

import React, { useState, useEffect, useRef, memo, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Leaf, Sprout, Wind,
    Sun, Droplets, ArrowUpRight, Heart, Sparkles
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link { title: string; url: string; icon?: string; }
export interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

const OrganicBackground = memo(() => {
    const sunGlowRef = useRef<HTMLDivElement>(null);
    const leafBlurRef = useRef<HTMLDivElement>(null);
    const dewBlurRef = useRef<HTMLDivElement>(null);
    const pollenContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const y = window.scrollY;
                    if (sunGlowRef.current) sunGlowRef.current.style.transform = `translateY(${y * 0.15}px)`;
                    if (leafBlurRef.current) leafBlurRef.current.style.transform = `translate(${-y * 0.08}px, ${y * 0.1}px) rotate(${y * 0.02}deg)`;
                    if (dewBlurRef.current) dewBlurRef.current.style.transform = `translateY(${y * 0.2}px)`;
                    if (pollenContainerRef.current) pollenContainerRef.current.style.transform = `translateY(${-y * 0.1}px)`;
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#f4fcf6]">
            <div className="absolute inset-0 opacity-[0.04] mix-blend-multiply bg-[url('/noise.svg')]" />
            <div ref={sunGlowRef} className="absolute w-[800px] h-[800px] rounded-full mix-blend-screen will-change-transform"
                style={{ background: 'radial-gradient(circle, rgba(253, 250, 218, 0.8) 0%, rgba(253, 250, 218, 0) 60%)', top: '-20%', right: '-10%' }} />
            <div ref={leafBlurRef} className="absolute w-[600px] h-[600px] rounded-full blur-[100px] mix-blend-multiply opacity-40 will-change-transform"
                style={{ background: 'radial-gradient(circle, #bbf7d0 0%, transparent 70%)', top: '10%', left: '-15%', animation: 'morph 15s ease-in-out infinite' }} />
            <div ref={dewBlurRef} className="absolute w-[700px] h-[700px] rounded-full blur-[120px] mix-blend-multiply opacity-30 will-change-transform"
                style={{ background: 'radial-gradient(circle, #ccfbf1 0%, transparent 70%)', bottom: '-10%', right: '10%', animation: 'morph 20s ease-in-out infinite reverse' }} />
            <div ref={pollenContainerRef} className="absolute inset-0 will-change-transform opacity-60">
                {Array.from({ length: 15 }).map((_, i) => (
                    <div key={i} className="absolute rounded-full bg-white/60 blur-[1px]"
                        style={{
                            width: Math.random() * 4 + 2 + 'px',
                            height: Math.random() * 4 + 2 + 'px',
                            top: Math.random() * 100 + '%',
                            left: Math.random() * 100 + '%',
                            animation: `float ${Math.random() * 10 + 10}s linear infinite`,
                            animationDelay: `-${Math.random() * 10}s`
                        }}
                    />
                ))}
            </div>
        </div>
    );
});
OrganicBackground.displayName = "OrganicBackground";

export function EcoSphere({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => setIsMounted(true), []);
    if (!isMounted) return null;

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');

                .font-serif { font-family: 'Lora', serif; }
                .font-sans { font-family: 'DM Sans', sans-serif; }

                @keyframes morph {
                    0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
                    25% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
                    50% { border-radius: 40% 50% 40% 60% / 40% 40% 60% 50%; }
                    75% { border-radius: 70% 30% 50% 50% / 30% 50% 50% 70%; }
                }
                @keyframes float {
                    0% { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-100vh) translateX(20px) rotate(360deg); opacity: 0; }
                }
                @keyframes slide-up-fade {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .stagger-1 { animation: slide-up-fade 1s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
                .stagger-2 { animation: slide-up-fade 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
                .stagger-3 { animation: slide-up-fade 1s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; opacity: 0; }

                .organic-glass {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(24px);
                    -webkit-backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 20px 40px -10px rgba(6, 78, 59, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1);
                }
                .morphing-avatar {
                    animation: morph 8s ease-in-out infinite;
                    overflow: hidden;
                    border: 6px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 20px 40px rgba(6, 78, 59, 0.1);
                    transition: all 0.5s ease;
                }
                .morphing-avatar:hover {
                    border-radius: 50% !important;
                    transform: scale(1.02);
                }
                .leaf-link { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
                .leaf-link:hover {
                    background: rgba(255, 255, 255, 0.95);
                    transform: translateY(-4px);
                    box-shadow: 0 15px 30px -5px rgba(6, 78, 59, 0.1);
                }

                /* ───────────────────────────────────────────
                   CHAT PANEL — layout fix
                   mesaj alanı scroll, input altta sabit
                ─────────────────────────────────────────── */
                .ecosphere-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .ecosphere-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .ecosphere-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .ecosphere-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .ecosphere-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div className="min-h-screen text-[#064e3b] font-sans selection:bg-[#d1fae5] selection:text-[#064e3b] relative flex flex-col">
                <OrganicBackground />

                {/* HEADER */}
                <header className="fixed top-0 left-0 right-0 z-40 p-5 md:p-8 transition-all duration-500 bg-gradient-to-b from-[#f4fcf6]/90 via-[#f4fcf6]/50 to-transparent backdrop-blur-[2px]">
                    <nav className="max-w-6xl mx-auto flex justify-between items-center">
                        <div className="flex items-center gap-2 text-lg font-serif italic text-[#166534]">
                            <Leaf className="w-5 h-5 text-[#22c55e]" />
                            <span>EcoProfile</span>
                        </div>
                        <Button
                            variant="outline"
                            className="rounded-full border-[#166534]/30 text-[#166534] bg-white/50 backdrop-blur-md hover:bg-[#166534] hover:text-white transition-all duration-300 shadow-sm"
                            onClick={() => setShowBooking(true)}
                        >
                            Connect
                        </Button>
                    </nav>
                </header>

                {/* MAIN CONTENT */}
                <main className="relative z-10 pt-32 pb-40 px-5 flex-1 w-full overflow-x-hidden">
                    <div className="max-w-5xl mx-auto">

                        {/* Hero */}
                        <section className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center mb-24 stagger-1">
                            <div className="md:col-span-7 order-2 md:order-1 flex flex-col justify-center">
                                <h1 className="font-serif text-5xl md:text-7xl font-medium text-[#022c22] mb-6 leading-[1.1] tracking-tight">
                                    {profile.headline}
                                </h1>
                                <p className="text-lg md:text-xl text-[#166534]/80 mb-8 leading-relaxed font-light max-w-xl">
                                    {profile.bio}
                                </p>
                                <div className="flex flex-wrap gap-4">
                                    <Button
                                        onClick={() => setShowBooking(true)}
                                        className="bg-[#166534] text-white font-medium text-base px-8 py-6 rounded-full shadow-[0_10px_30px_-10px_rgba(22,101,52,0.6)] transition-all duration-500 hover:shadow-[0_20px_40px_-10px_rgba(22,101,52,0.8)] hover:-translate-y-1 group"
                                    >
                                        <Sprout className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                                        Initiate Growth
                                    </Button>
                                </div>
                            </div>

                            <div className="md:col-span-5 order-1 md:order-2 flex justify-center relative">
                                <div className="relative group w-64 h-64 md:w-80 md:h-80">
                                    <div className="absolute -inset-8 bg-gradient-to-tr from-[#86efac] to-[#fef08a] opacity-30 rounded-full blur-3xl group-hover:opacity-50 transition-opacity duration-700" />
                                    <div className="w-full h-full morphing-avatar bg-white relative z-10">
                                        {profile.avatarUrl ? (
                                            <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-[#dcfce7] text-[#166534] text-6xl font-serif">
                                                {profile.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-4 -right-4 md:bottom-4 md:-right-4 z-20 organic-glass p-4 rounded-full shadow-xl animate-[float_6s_ease-in-out_infinite_alternate]">
                                        <Wind className="w-6 h-6 text-[#166534]" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Skills */}
                        {profile.skills && profile.skills.length > 0 && (
                            <section className="mb-24 stagger-2">
                                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                    {profile.skills.map((skill, i) => (
                                        <span key={i} className="px-6 py-2.5 organic-glass rounded-[2rem] text-[13px] uppercase tracking-wider font-medium text-[#166534] hover:bg-white hover:scale-105 transition-all cursor-default">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Links */}
                        {profile.links && profile.links.length > 0 && (
                            <section className="space-y-4 mb-24 stagger-3">
                                <div className="flex items-center gap-4 mb-8">
                                    <h3 className="text-sm font-serif italic text-[#166534]/60">Digital Ecosystem</h3>
                                    <div className="h-px bg-gradient-to-r from-[#166534]/20 to-transparent flex-1" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {profile.links.map((link, index) => (
                                        <a key={index} href={link.url} target="_blank" rel="noopener noreferrer"
                                            className="leaf-link organic-glass rounded-[2rem] p-6 flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-[#f0fdf4] flex items-center justify-center text-[#166534] group-hover:bg-[#166534] group-hover:text-white transition-colors duration-500">
                                                    <ArrowUpRight className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                                </div>
                                                <span className="text-lg font-medium text-[#064e3b]">{link.title}</span>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Widgets */}
                        {profile.parsedWidgetSettings && (
                            <section className="stagger-3">
                                <div className="flex items-center gap-4 mb-10">
                                    <div className="p-3 bg-[#dcfce7] rounded-full text-[#166534] shadow-inner">
                                        <Sun className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-3xl font-serif text-[#064e3b]">Growth & Offerings</h2>
                                </div>
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="lg"
                                    themeName="ecosphere"
                                />
                            </section>
                        )}
                    </div>
                </main>

                {/* CHAT FAB */}
                <div className="fixed bottom-6 right-6 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        aria-label={isChatOpen ? "Close chat" : "Open chat"}
                        className={`w-16 h-16 rounded-full shadow-[0_15px_30px_rgba(6,78,59,0.3)] transition-all duration-500 flex items-center justify-center ${
                            isChatOpen
                                ? 'bg-white text-[#166534] rotate-90 scale-95 border border-[#166534]/10'
                                : 'bg-[#166534] text-white hover:bg-[#14532d] hover:scale-110'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT MODAL
                    Mobil  : bottom-0, full width, h-[85vh]
                    Desktop: bottom-28, right-6, 420×650px
                    Yapı   : header (sabit) + chat body (esnek, scroll)
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-40 bg-[#064e3b]/20 backdrop-blur-sm animate-in fade-in duration-300"
                            onClick={() => setIsChatOpen(false)}
                        />

                        {/* Chat Panel */}
                        <aside className="fixed z-50 flex flex-col overflow-hidden
                            animate-in slide-in-from-bottom-8 fade-in duration-500
                            bottom-0 left-0 right-0 h-[85vh] rounded-t-[2.5rem]
                            md:bottom-28 md:right-6 md:left-auto md:w-[420px] md:h-[650px] md:rounded-[2.5rem]
                            bg-white/90 backdrop-blur-3xl
                            shadow-[0_30px_80px_rgba(6,78,59,0.2)]
                            border border-white/50
                        ">
                            {/* Header — flex-shrink-0, her zaman üstte */}
                            <header className="flex-shrink-0 px-8 py-6 border-b border-[#166534]/10 flex items-center justify-between bg-gradient-to-b from-[#f0fdf4] to-transparent">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center text-[#166534]">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-serif text-lg font-medium text-[#064e3b] leading-none">Eco Assistant</p>
                                        <p className="text-[11px] text-[#166534]/50 mt-0.5 tracking-wide">Online</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#166534]/40 hover:text-[#166534] hover:bg-[#f0fdf4] transition-all"
                                    aria-label="Close Chat"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </header>

                            {/* Chat Body — flex-1 min-h-0, ecosphere-chat-body override */}
                            <div className="flex-1 min-h-0 ecosphere-chat-body">
                                <WidgetThemeProvider themeName="ecosphere">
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
                        </aside>
                    </>
                )}

                <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} hostUsername={profile.username} hostName={profile.name} />

                <footer className="relative z-10 w-full text-center py-10">
                    <div className="flex justify-center items-center gap-2 text-sm text-[#166534]/60 mb-6 font-serif italic">
                        <span>Cultivated with</span>
                        <Heart className="w-4 h-4 text-[#22c55e] fill-[#22c55e] animate-pulse" />
                        <span>by {profile.name}</span>
                    </div>
                    <Branding left className="relative bottom-0 flex justify-center w-full opacity-60 hover:opacity-100 transition-opacity" />
                </footer>
            </div>
        </SessionProvider>
    );
}
