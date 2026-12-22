"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageCircle, X, Circle, Globe, Loader2, Sparkles } from "lucide-react";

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

export function NoirEditorial({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Manrope:wght@200;400;600&display=swap');
                
                .font-artistic { font-family: 'Syne', sans-serif; }
                .font-body { font-family: 'Manrope', sans-serif; }

                .grain-overlay {
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
                }
                
                .text-stroke {
                    -webkit-text-stroke: 1px rgba(255,255,255,0.2);
                    color: transparent;
                }
                .dark .text-stroke {
                    -webkit-text-stroke: 1px rgba(255,255,255,0.1);
                }
                .light .text-stroke {
                    -webkit-text-stroke: 1px rgba(0,0,0,0.1);
                }
            `}} />

            <div suppressHydrationWarning className="min-h-screen w-full bg-[#111] text-[#e0e0e0] font-body selection:bg-white selection:text-black overflow-x-clip relative">

                {/* --- AMBIENT BACKGROUND --- */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-[#0a0a0a]" />
                    {/* Interactive Spotlight */}
                    <div
                        className="absolute w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] transition-transform duration-100 ease-out"
                        style={{ transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)` }}
                    />
                    <div className="absolute inset-0 grain-overlay opacity-40 mix-blend-overlay" />
                </div>

                {/* --- NAVIGATION --- */}
                <nav className="fixed top-0 w-full z-40 px-8 py-6 flex justify-between items-center mix-blend-difference text-white">
                    <span className="font-artistic font-bold text-xl tracking-tighter">NOIR.</span>
                    <div className="flex gap-4 items-center">
                        <span className="text-xs uppercase tracking-widest opacity-60 hidden md:block">Est. 2024</span>
                        {/* ThemeToggle için wrapper - blend mode fix */}
                        <div className="mix-blend-normal">
                            <ThemeToggle />
                        </div>
                    </div>
                </nav>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen">

                    {/* --- LEFT: STICKY IDENTITY --- */}
                    <div className="relative p-8 md:p-20 flex flex-col justify-center min-h-[60vh] lg:h-screen lg:sticky lg:top-0 border-b lg:border-b-0 lg:border-r border-white/5">
                        <div className="absolute top-10 left-10 opacity-20 animate-spin-slow">
                            <Sparkles className="w-12 h-12" />
                        </div>

                        <div className="space-y-8">
                            <div className="relative inline-block group cursor-pointer">
                                <div className="absolute -inset-4 border border-white/10 rounded-full scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-700 ease-out" />
                                <Avatar className="w-32 h-32 rounded-full border-2 border-white/10 grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                    <AvatarFallback className="bg-[#222] text-white">NO</AvatarFallback>
                                </Avatar>
                            </div>

                            <div>
                                <h1 className="font-artistic text-7xl md:text-8xl lg:text-9xl font-bold leading-[0.85] tracking-tight text-white mix-blend-overlay opacity-90">
                                    {profile.name.split(' ')[0]}
                                    <span className="block text-stroke opacity-50">{profile.name.split(' ').slice(1).join(' ')}</span>
                                </h1>
                            </div>

                            <p className="max-w-md text-lg text-o-zinc-400 font-light leading-relaxed border-l-2 border-white/20 pl-6">
                                {profile.headline || "Creating digital experiences that exist on the edge of possibility."}
                            </p>

                            <div className="flex gap-3">
                                <div className="px-4 py-2 border border-white/10 rounded-full text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-white hover:text-black transition-colors cursor-default">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                    Available
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- RIGHT: SCROLLING CONTENT --- */}
                    <div className="p-8 md:p-20 flex flex-col gap-24">

                        {/* 01. INTRO / BIO */}
                        <section className="pt-10 lg:pt-32">
                            <span className="text-xs font-bold uppercase tracking-[0.3em] text-white/30 mb-8 block">01 — Manifesto</span>
                            {profile.bio && (
                                <p className="text-2xl md:text-3xl lg:text-4xl font-light leading-normal text-o-zinc-300 pb-12">
                                    {profile.bio}
                                </p>
                            )}

                        </section>

                        {/* 02. LINKS (Styled as Archive Entries) */}
                        <section>
                            <span className="text-xs font-bold uppercase tracking-[0.3em] text-white/30 mb-8 block">02 — Selected Works</span>
                            <div className="flex flex-col border-t border-white/10">
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group relative border-b border-white/10 py-12 flex items-baseline justify-between hover:bg-white/5 transition-colors px-4 -mx-4"
                                    >
                                        <div className="flex items-baseline gap-6 z-10">
                                            <span className="font-artistic text-xl text-white/20 group-hover:text-white transition-colors">
                                                {(i + 1).toString().padStart(2, '0')}
                                            </span>
                                            <h3 className="text-4xl md:text-5xl font-artistic font-bold text-white group-hover:translate-x-4 transition-transform duration-500">
                                                {link.title}
                                            </h3>
                                        </div>
                                        <ArrowUpRight className="w-8 h-8 text-white/50 group-hover:text-white group-hover:rotate-45 transition-all duration-300" />

                                        {/* Hover Image Reveal Effect (Simulated with Gradient) */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                    </a>
                                ))}
                            </div>
                        </section>

                        {/* DYNAMIC WIDGETS */}
                        {profile.parsedWidgetSettings && (
                            <div className="mt-12">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="lg"
                                    themeName="noireditorial"
                                />
                            </div>
                        )}

                        {/* 03. SKILLS */}
                        <section className="pb-32">
                            <span className="text-xs font-bold uppercase tracking-[0.3em] text-white/30 mb-8 block">03 — Arsenal</span>
                            <div className="flex flex-wrap gap-x-4 gap-y-2">
                                {profile.skills.map((skill, i) => (
                                    <span key={i} className="text-xl md:text-2xl text-o-zinc-500 hover:text-white transition-colors cursor-default">
                                        {skill} <span className="text-white/10 mx-2">/</span>
                                    </span>
                                ))}
                            </div>
                        </section>

                    </div>
                </div>

                {/* --- FLOATING INTERACTION --- */}
                <div className="fixed bottom-8 right-8 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`h-16 w-16 rounded-full border border-white/10 backdrop-blur-md shadow-2xl transition-all duration-500 flex items-center justify-center ${isChatOpen ? 'bg-white text-black rotate-90' : 'bg-black/50 text-white hover:scale-110 hover:bg-white hover:text-black'}`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
                    </Button>
                </div>

              {/* --- CHAT DRAWER (Noir Optimized) --- */}
{isChatOpen && (
    <>
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-40 transition-opacity duration-500" onClick={() => setIsChatOpen(false)} />
        
        {/* Ana Konteynır: h-[100dvh] mobil tarayıcı uyumluluğu için eklendi */}
        <div className="fixed bottom-0 right-0 md:bottom-8 md:right-12 z-50 w-full md:w-[480px] h-[90vh] md:h-[700px] bg-[#0A0A0A] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,1)] md:rounded-[2rem] overflow-hidden flex flex-col animate-in slide-in-from-bottom-20 fade-in duration-500">
            
            {/* 1. Header (Sabit) */}
            <div className="shrink-0 p-6 border-b border-white/5 bg-[#0F0F0F] flex justify-between items-center relative overflow-hidden">
                <div className="absolute inset-0 grain-overlay opacity-20 pointer-events-none" />
                <div className="flex items-center gap-4 relative z-10">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                        <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-20" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-artistic font-black text-sm tracking-[0.2em] text-white">CONCIERGE_v.2.0</span>
                        <span className="text-[9px] uppercase tracking-widest text-white/40">Secure Encrypted Link</span>
                    </div>
                </div>
                <button 
                    onClick={() => setIsChatOpen(false)}
                    className="p-2 hover:bg-white hover:text-black rounded-full transition-all duration-300 relative z-10 border border-white/5"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* 2. Chat Area (MİMARİ DÜZELTME)
                flex-1: Kalan tüm alanı kaplar.
                min-h-0: İçerik taştığında konteynırı büyütmez, scroll yapılmasını sağlar.
                flex-col: İçindeki ChatInterface'in yazı yazma kısmını en alta iter.
            */}
            <div className="flex-1 w-full relative flex flex-col min-h-0 bg-black cyber-scroll">
                <div className="absolute inset-0 grain-overlay opacity-10 pointer-events-none z-0" />
                
                <div className="flex-1 w-full h-full relative z-10 flex flex-col">
                    <WidgetThemeProvider themeName="noireditorial">
                        <ChatInterface
                            username={profile.username}
                            userName={profile.name}
                            avatarUrl={profile.avatarUrl || undefined}
                            onBookingIntent={() => { setShowBooking(true); setIsChatOpen(false); }}
                            transparent={true}
                        />
                    </WidgetThemeProvider>
                </div>
            </div>

            {/* 3. Footer Action (Sabit) */}
            <div className="shrink-0 p-5 bg-[#0F0F0F] border-t border-white/5">
                <Button
                    onClick={() => { setShowBooking(true); setIsChatOpen(false); }}
                    className="w-full bg-white text-black hover:bg-o-zinc-200 font-bold tracking-[0.2em] uppercase py-7 rounded-2xl font-artistic text-sm shadow-xl transition-all duration-500 hover:-translate-y-1 active:scale-95"
                >
                    <Sparkles className="w-4 h-4 mr-3" />
                    Book Private Session
                </Button>
            </div>

            {/* Custom Scrollbar Stili (Scoped) */}
            <style dangerouslySetInnerHTML={{
                __html: `
                .cyber-scroll::-webkit-scrollbar { width: 4px; }
                .cyber-scroll::-webkit-scrollbar-track { background: transparent; }
                .cyber-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
                .cyber-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
            `}} />
        </div>
    </>
)}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                {/* Integrated Branding */}
                <Branding left className="bottom-6" />
            </div>
        </SessionProvider>
    );
}
