"use client";

import React, { useState, useEffect, useRef, memo, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { 
    ArrowUpRight, MessageSquare, X, Sparkles, 
    Globe, Star, Box, Zap, Fingerprint, Hexagon 
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

// --- TYPES ---
interface Link { title: string; url: string; icon?: string; }
export interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

// --- ATOMIC MICRO-COMPONENTS ---

/**
 * 60FPS Zero Re-render Holographic Engine
 */
const HoloBackground = memo(() => {
    const bgRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!bgRef.current) return;
        bgRef.current.style.setProperty('--mouse-x', `${e.clientX}px`);
        bgRef.current.style.setProperty('--mouse-y', `${e.clientY}px`);
    }, []);

    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const y = window.scrollY;
                    if (bgRef.current) bgRef.current.style.setProperty('--scroll-y', `${y}px`);
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("mousemove", handleMouseMove);
        };
    }, [handleMouseMove]);

    return (
        <div className="fixed inset-0 pointer-events-none z-0 bg-[#05050a] overflow-hidden" ref={bgRef}>
            {/* Cyber Grid */}
            <div className="absolute inset-0 opacity-20" 
                style={{
                    backgroundImage: 'linear-gradient(rgba(0, 240, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                    transform: 'perspective(1000px) rotateX(60deg) translateY(calc(var(--scroll-y, 0) * 0.2)) scale(2.5)',
                    transformOrigin: 'top center',
                }} 
            />
            
            {/* Holographic Nebulas */}
            <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/10 blur-[120px] mix-blend-screen animate-[float_20s_ease-in-out_infinite]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-o-fuchsia-600/10 blur-[150px] mix-blend-screen animate-[float_25s_ease-in-out_infinite_reverse]" />

            {/* Hardware Accelerated Mouse Spotlight */}
            <div className="absolute inset-0 opacity-40 transition-opacity duration-300 mix-blend-screen will-change-transform"
                style={{ background: 'radial-gradient(600px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh), rgba(0, 240, 255, 0.15), transparent 40%)' }} 
            />
        </div>
    );
});
HoloBackground.displayName = "HoloBackground";

/**
 * 3D Holographic Parallax Card
 */
const HoloCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
    const cardRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        cardRef.current.style.setProperty('--card-mouse-x', `${x}px`);
        cardRef.current.style.setProperty('--card-mouse-y', `${y}px`);
    }, []);

    const handleMouseLeave = useCallback(() => {
        if (!cardRef.current) return;
        cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    }, []);

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`group relative transition-transform duration-200 ease-out will-change-transform ${className}`}
        >
            {/* Iridescent Border Aura */}
            <div className="absolute -inset-[1px] rounded-[inherit] bg-gradient-to-r from-cyan-500 via-o-purple-500 to-o-fuchsia-500 opacity-0 group-hover:opacity-50 blur-sm transition-opacity duration-500" />
            
            {/* Internal Parallax Glare */}
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 z-20 overflow-hidden mix-blend-overlay transition-opacity duration-500"
                style={{ background: 'radial-gradient(400px circle at var(--card-mouse-x, 0) var(--card-mouse-y, 0), rgba(255, 255, 255, 0.4), transparent 50%)' }}
            />
            
            <div className="relative z-10 h-full w-full">{children}</div>
        </div>
    );
};

// --- MAIN ARCHITECTURE ---
export function HoloGlass({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null;

    return (
        <SessionProvider>
            {/* INJECTED GLOBAL STYLES */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');

                .font-holo { font-family: 'Outfit', sans-serif; }
                .font-cyber { font-family: 'Space Mono', monospace; }

                @keyframes float {
                    0%, 100% { transform: translateY(0) scale(1); }
                    50% { transform: translateY(-20px) scale(1.05); }
                }

                @keyframes holo-gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }

                @keyframes glitch-reveal {
                    0% { opacity: 0; transform: translateY(20px) scale(0.95); filter: blur(10px) hue-rotate(90deg); }
                    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0) hue-rotate(0deg); }
                }

                .stagger-1 { animation: glitch-reveal 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s forwards; opacity: 0; }
                .stagger-2 { animation: glitch-reveal 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s forwards; opacity: 0; }
                .stagger-3 { animation: glitch-reveal 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s forwards; opacity: 0; }

                .glass-premium {
                    background: rgba(10, 10, 15, 0.6);
                    backdrop-filter: blur(20px) saturate(150%);
                    -webkit-backdrop-filter: blur(20px) saturate(150%);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    box-shadow: 0 30px 60px -10px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
                }

                .text-holo {
                    background: linear-gradient(to right, #00f0ff, #7000ff, #ff003c, #00f0ff);
                    background-size: 200% auto;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: holo-gradient 4s linear infinite;
                }

                .scan-line {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to bottom, transparent, rgba(0, 240, 255, 0.2), transparent);
                    transform: translateY(-100%);
                    animation: scan 4s linear infinite;
                    pointer-events: none;
                }
                @keyframes scan {
                    0% { transform: translateY(-100%); }
                    100% { transform: translateY(100%); }
                }
            `}} />

            <div className="min-h-screen bg-[#05050a] text-white font-holo overflow-x-hidden relative selection:bg-cyan-500/30 selection:text-cyan-50">
                
                <HoloBackground />

                {/* --- HEADER --- */}
                <header className="fixed top-0 w-full z-40 p-5 md:p-8 transition-all duration-500 bg-gradient-to-b from-[#05050a] to-transparent">
                    <nav className="max-w-6xl mx-auto glass-premium border border-white/5 rounded-full px-6 py-4 flex justify-between items-center shadow-2xl">
                        <div className="flex items-center gap-3">
                            <Hexagon className="w-6 h-6 text-cyan-400 animate-[spin_10s_linear_infinite]" />
                            <span className="font-bold text-lg tracking-widest uppercase">Holo<span className="font-light text-cyan-400">Glass</span></span>
                        </div>
                        <Button
                            onClick={() => setShowBooking(true)}
                            className="bg-white/10 hover:bg-white/20 text-white rounded-full font-cyber text-xs uppercase tracking-widest border border-white/10 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                        >
                            <Zap className="w-4 h-4 mr-2 text-cyan-400" /> Connect
                        </Button>
                    </nav>
                </header>

                {/* --- MAIN CONTENT --- */}
                <main className="relative z-10 pt-40 pb-32 px-4 flex-1 w-full">
                    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">

                        {/* === HERO SECTION (Center) === */}
                        <div className="lg:col-span-12 flex flex-col items-center text-center mb-16 stagger-1">
                            
                            {/* Holographic Avatar */}
                            <div className="relative mb-10 group cursor-crosshair">
                                <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-cyan-500 via-o-purple-500 to-o-fuchsia-500 blur-xl opacity-40 group-hover:opacity-70 group-hover:rotate-180 transition-all duration-1000" />
                                <div className="absolute inset-0 rounded-full border border-cyan-400/50 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
                                <Avatar className="w-36 h-36 md:w-44 md:h-44 border-2 border-white/20 relative z-10 bg-[#05050a] p-1 transition-transform duration-500 group-hover:scale-105">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full grayscale group-hover:grayscale-0 transition-all duration-500" />
                                    <AvatarFallback className="text-5xl font-cyber bg-[#05050a] text-cyan-400">
                                        {profile.name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="absolute bottom-2 right-2 z-20 glass-premium text-cyan-400 text-[10px] font-cyber px-3 py-1.5 rounded-full flex items-center gap-2 border border-cyan-400/30 shadow-[0_0_15px_rgba(0,240,255,0.5)]">
                                    <Sparkles className="w-3 h-3" /> ONLINE
                                </div>
                            </div>

                            <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-6 uppercase">
                                <span className="text-holo drop-shadow-[0_0_30px_rgba(112,0,255,0.4)]">{profile.name}</span>
                            </h1>

                            {profile.headline && (
                                <p className="text-lg md:text-xl text-white/60 max-w-2xl font-light leading-relaxed tracking-wide">
                                    {profile.headline}
                                </p>
                            )}

                            {/* Skills Nodes */}
                            {profile.skills && profile.skills.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-3 mt-10">
                                    {profile.skills.map((skill, i) => (
                                        <span key={i} className="glass-premium px-5 py-2.5 rounded-full text-xs font-cyber tracking-widest uppercase text-cyan-50 border-white/10 hover:border-cyan-400/50 hover:text-cyan-400 hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] transition-all cursor-default">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* === BIO & STATS === */}
                        {profile.bio && (
                            <div className="lg:col-span-8 stagger-2">
                                <HoloCard className="h-full rounded-[2rem]">
                                    <div className="glass-premium rounded-[2rem] p-8 md:p-10 h-full flex flex-col justify-center overflow-hidden">
                                        <div className="scan-line" />
                                        <div className="flex items-center gap-3 mb-6 opacity-60">
                                            <Fingerprint className="w-5 h-5 text-o-fuchsia-400" />
                                            <span className="text-xs font-cyber font-bold uppercase tracking-widest text-o-fuchsia-400">Identity Data</span>
                                        </div>
                                        <p className="text-lg md:text-2xl leading-relaxed text-white/80 font-light">
                                            {profile.bio}
                                        </p>
                                    </div>
                                </HoloCard>
                            </div>
                        )}

                        <div className="lg:col-span-4 stagger-2 flex flex-col gap-6">
                            <HoloCard className="rounded-[2rem] flex-1">
                                <div className="glass-premium rounded-[2rem] p-8 h-full flex flex-col justify-center items-center text-center border-t-2 border-t-cyan-500/50">
                                    <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-cyan-400 to-blue-600 mb-2 drop-shadow-[0_0_20px_rgba(0,240,255,0.3)]">SYS</span>
                                    <span className="text-xs font-cyber text-white/50 uppercase tracking-[0.3em]">Operational</span>
                                </div>
                            </HoloCard>
                            <Button
                                onClick={() => setShowBooking(true)}
                                className="h-20 w-full rounded-[2rem] bg-gradient-to-r from-cyan-500 via-blue-600 to-o-purple-600 hover:from-cyan-400 hover:to-o-purple-500 text-white font-black text-lg shadow-[0_10px_40px_rgba(0,240,255,0.4)] transition-all transform hover:scale-[1.02] uppercase tracking-widest font-cyber"
                            >
                                Execute Protocol
                            </Button>
                        </div>

                        {/* === DIGITAL PRESENCE (Links) === */}
                        {profile.links && profile.links.length > 0 && (
                            <div className="lg:col-span-12 mt-10 stagger-3">
                                <div className="flex items-center gap-3 mb-8 px-2">
                                    <Globe className="w-5 h-5 text-o-purple-400" />
                                    <span className="text-xs font-cyber font-bold uppercase tracking-[0.3em] text-o-purple-400">Network Nodes</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {profile.links.map((link, i) => (
                                        <HoloCard key={i} className="rounded-2xl">
                                            <a
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block glass-premium rounded-2xl p-6 h-full flex flex-col justify-between group hover:bg-white/5"
                                            >
                                                <div className="flex justify-between items-start mb-8">
                                                    <div className="font-cyber text-xs text-white/30 group-hover:text-cyan-400 transition-colors">
                                                        N.{String(i + 1).padStart(2, '0')}
                                                    </div>
                                                    <ArrowUpRight className="w-6 h-6 text-white/20 group-hover:text-cyan-400 transition-all duration-300 group-hover:rotate-12 group-hover:scale-110" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-xl md:text-2xl mb-2 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-o-fuchsia-400 transition-all">
                                                        {link.title}
                                                    </h3>
                                                    <p className="text-xs text-white/40 font-cyber truncate">
                                                        {link.url.replace(/^https?:\/\//, '')}
                                                    </p>
                                                </div>
                                            </a>
                                        </HoloCard>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* === DYNAMIC WIDGETS === */}
                        {profile.parsedWidgetSettings && (
                            <div className="lg:col-span-12 mt-16 stagger-3">
                                <HoloCard className="rounded-[2.5rem]">
                                    <div className="glass-premium rounded-[2.5rem] p-8 md:p-12">
                                        <div className="flex items-center gap-3 mb-10 pb-6 border-b border-white/10">
                                            <Box className="w-6 h-6 text-cyan-400" />
                                            <h2 className="text-2xl font-bold uppercase tracking-widest text-white">Interface Modules</h2>
                                        </div>
                                        <div className="relative z-10">
                                            <WidgetRenderer
                                                settings={profile.parsedWidgetSettings}
                                                products={profile.products || []}
                                                username={profile.username}
                                                spacing="lg"
                                                themeName="hologlass"
                                            />
                                        </div>
                                    </div>
                                </HoloCard>
                            </div>
                        )}
                    </div>
                </main>

                {/* --- FIXED BRANDING (BOTTOM LEFT) --- */}
                <div className="fixed bottom-6 left-6 z-30 opacity-40 hover:opacity-100 transition-opacity duration-500">
                    <Branding />
                </div>

                {/* --- HOLO CHAT ORB (BOTTOM RIGHT) --- */}
                {!isChatOpen && (
                    <div className="fixed bottom-6 right-6 z-40 animate-in fade-in duration-500">
                        <div className="relative group">
                            {/* Orb Aura */}
                            <div className="absolute -inset-2 bg-cyan-500 rounded-full blur-xl opacity-40 group-hover:opacity-80 transition-opacity animate-pulse" />
                            <Button
                                onClick={() => setIsChatOpen(true)}
                                className="w-16 h-16 rounded-full bg-[#05050a] border border-cyan-400/50 shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-110 transition-transform duration-300 relative z-10 flex items-center justify-center text-cyan-400 hover:text-white"
                            >
                                <MessageSquare className="w-6 h-6" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* --- CYBER CHAT MODAL --- */}
                {isChatOpen && (
                    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-end md:justify-center p-0 md:p-6 animate-in fade-in duration-300">
                        <div className="absolute inset-0 bg-[#05050a]/80 backdrop-blur-xl cursor-crosshair" onClick={() => setIsChatOpen(false)} />
                        
                        <div className="w-full md:max-w-md h-[90vh] md:h-[700px] glass-premium md:rounded-[2.5rem] rounded-t-[2.5rem] flex flex-col relative z-10 border-t-2 border-t-cyan-400 shadow-[0_0_80px_rgba(0,240,255,0.2)] animate-in slide-in-from-bottom-12 duration-500">
                            
                            <button
                                onClick={() => setIsChatOpen(false)}
                                className="absolute top-6 right-6 text-white/40 hover:text-cyan-400 hover:rotate-90 transition-all duration-300 z-50"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="p-8 border-b border-white/10 bg-white/5">
                                <h2 className="text-2xl font-black uppercase tracking-widest text-white drop-shadow-md">AI Terminal</h2>
                                <p className="font-cyber text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-400 mt-2 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#00f0ff]" />
                                    Connection Established
                                </p>
                            </div>

                            <div className="flex-1 overflow-hidden bg-black/40 p-2">
                                <WidgetThemeProvider themeName="hologlass">
                                    <ChatInterface
                                        username={profile.username}
                                        userName={profile.name}
                                        avatarUrl={profile.avatarUrl || undefined}
                                        onBookingIntent={() => setShowBooking(true)}
                                        transparent={true}
                                    />
                                </WidgetThemeProvider>
                            </div>
                        </div>
                    </div>
                )}

                <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} hostUsername={profile.username} hostName={profile.name} />
                
            </div>
        </SessionProvider>
    );
}
