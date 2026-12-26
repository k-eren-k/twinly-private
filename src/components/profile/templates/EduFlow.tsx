"use client";

import React, { useState, useEffect, useRef, memo, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, GraduationCap, BookOpen,
    Calendar, Users, BookMarked, Search, ArrowRight, Lightbulb, Sparkles, Compass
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
 * Uzamsal (Spatial) Arka Plan: Izgara + Kinetik Ağ + Okuma Lazer Çubuğu
 */
const SpatialBackground = memo(() => {
    const bgRef = useRef<HTMLDivElement>(null);
    const progressBarRef = useRef<HTMLDivElement>(null);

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
                    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                    const scrollPercent = maxScroll > 0 ? (y / maxScroll) * 100 : 0;
                    if (progressBarRef.current) progressBarRef.current.style.width = `${scrollPercent}%`;
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        handleScroll(); 
        
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("mousemove", handleMouseMove);
        };
    }, [handleMouseMove]);

    return (
        <div className="fixed inset-0 pointer-events-none z-0 bg-[#f8fafc] overflow-hidden" ref={bgRef}>
            {/* Top Laser Progress Bar */}
            <div className="absolute top-0 left-0 h-[2px] bg-gradient-to-r from-blue-400 via-o-indigo-500 to-cyan-400 z-50 transition-none will-change-[width] shadow-[0_0_15px_rgba(99,102,241,0.8)]" ref={progressBarRef} style={{ width: '0%' }} />

            {/* Precision Grid */}
            <div className="absolute inset-0 spatial-grid opacity-50" />
            
            {/* Breathing Knowledge Mesh (Kinetic Aura) */}
            <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-tr from-blue-200/40 to-o-indigo-300/30 blur-[120px] mix-blend-multiply animate-[spin_40s_linear_infinite]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-bl from-cyan-200/30 to-o-violet-200/40 blur-[100px] mix-blend-multiply animate-[spin_30s_linear_infinite_reverse]" />

            {/* Mouse Spotlight */}
            <div className="absolute inset-0 opacity-60 transition-opacity duration-300 will-change-transform mix-blend-overlay"
                style={{ background: 'radial-gradient(800px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh), rgba(255, 255, 255, 1), transparent 50%)' }} 
            />
        </div>
    );
});
SpatialBackground.displayName = "SpatialBackground";

/**
 * 3D Manyetik Kart: İçine giren nesneyi fareye doğru 3D uzayda eğer. (Haptic Tilt)
 */
const MagneticCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
    const cardRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Eğim hesaplama (Max 4 derece yatır)
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
        cardRef.current.style.setProperty('--local-mouse-x', `${x}px`);
        cardRef.current.style.setProperty('--local-mouse-y', `${y}px`);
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
            className={`group relative transition-transform duration-300 ease-out will-change-transform ${className}`}
        >
            {/* Kart İçi Camsı Parlama */}
            <div className="pointer-events-none absolute inset-0 rounded-inherit opacity-0 transition-opacity duration-500 group-hover:opacity-100 z-0 overflow-hidden mix-blend-overlay"
                style={{ background: 'radial-gradient(600px circle at var(--local-mouse-x, 0) var(--local-mouse-y, 0), rgba(255, 255, 255, 0.8), transparent 40%)' }}
            />
            <div className="relative z-10 h-full">{children}</div>
        </div>
    );
};

// --- MAIN ARCHITECTURE ---
export function EduFlow({ profile }: { profile: ProfileData }) {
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
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');

                .font-serif { font-family: 'Playfair Display', serif; }
                .font-sans { font-family: 'Inter', sans-serif; }

                /* Spatial Grid */
                .spatial-grid {
                    background-size: 40px 40px;
                    background-image: 
                        linear-gradient(to right, rgba(148, 163, 184, 0.1) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(148, 163, 184, 0.1) 1px, transparent 1px);
                    mask-image: radial-gradient(circle at center, black 30%, transparent 90%);
                    -webkit-mask-image: radial-gradient(circle at center, black 30%, transparent 90%);
                }

                @keyframes slide-up-fade {
                    from { opacity: 0; transform: translateY(30px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .stagger-1 { animation: slide-up-fade 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards; opacity: 0; }
                .stagger-2 { animation: slide-up-fade 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
                .stagger-3 { animation: slide-up-fade 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; opacity: 0; }

                /* Spatial Glass Component */
                .spatial-glass {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(32px) saturate(120%);
                    -webkit-backdrop-filter: blur(32px) saturate(120%);
                    border: 1px solid rgba(255, 255, 255, 0.9);
                    box-shadow: 
                        0 20px 40px -10px rgba(15, 23, 42, 0.05),
                        inset 0 1px 0 rgba(255, 255, 255, 1),
                        inset 0 0 20px rgba(255, 255, 255, 0.5);
                }

                .expertise-badge {
                    position: relative;
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .expertise-badge::before {
                    content: ''; position: absolute; top: 0; left: -100%; width: 50%; height: 100%;
                    background: linear-gradient(to right, transparent, rgba(255,255,255,0.9), transparent);
                    transform: skewX(-20deg); transition: left 0.6s ease;
                }
                .expertise-badge:hover::before { left: 150%; }
                .expertise-badge:hover {
                    background: #f0fdf4; border-color: #86efac; color: #166534;
                    transform: translateY(-2px) scale(1.05);
                    box-shadow: 0 10px 20px -5px rgba(34, 197, 94, 0.2);
                }

                /* AI Orb Animation */
                @keyframes pulse-ring {
                    0% { transform: scale(0.8); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(79, 70, 229, 0); }
                    100% { transform: scale(0.8); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
                }
                .ai-orb { animation: pulse-ring 3s infinite cubic-bezier(0.215, 0.61, 0.355, 1); }
            `}} />

            <div className="min-h-screen bg-transparent text-o-slate-900 font-sans selection:bg-o-indigo-100 selection:text-o-indigo-900 relative flex flex-col">
                
                <SpatialBackground />

                {/* --- TOP BAR (Sticky Spatial Header) --- */}
                <header className="fixed top-0 left-0 right-0 z-40 bg-white/40 backdrop-blur-2xl border-b border-white/80 shadow-[0_4px_30px_rgba(0,0,0,0.02)] transition-all duration-300">
                    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-o-indigo-50 to-blue-50 rounded-xl border border-white shadow-sm relative overflow-hidden group">
                                <div className="absolute inset-0 bg-o-indigo-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                <Compass className="w-5 h-5 text-o-indigo-600 relative z-10" />
                            </div>
                            <span className="font-serif font-bold text-lg text-o-slate-800 tracking-wide">
                                {profile.name}
                            </span>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => setShowBooking(true)}
                            className="bg-o-slate-900 hover:bg-o-slate-800 text-white rounded-full shadow-lg shadow-o-slate-900/20 px-6 font-medium transition-all hover:scale-105"
                        >
                            Schedule Meeting
                        </Button>
                    </div>
                </header>

                {/* --- MAIN CONTENT (Grid Layout) --- */}
                <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-28 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full flex-1">

                    {/* === LEFT SIDEBAR (Profile) === */}
                    <aside className="lg:col-span-3 lg:sticky lg:top-28 h-fit space-y-6 stagger-1">
                        
                        <MagneticCard className="rounded-[2rem] rounded-tl-none">
                            <div className="spatial-glass rounded-[2rem] rounded-tl-none p-8 text-center h-full border border-white">
                                <div className="relative w-40 h-40 mx-auto mb-6">
                                    <div className="absolute -inset-2 bg-gradient-to-tr from-o-indigo-400 to-cyan-400 rounded-full blur-xl opacity-30 group-hover:opacity-60 transition-opacity duration-700 animate-pulse" />
                                    <Avatar className="w-full h-full border-[6px] border-white shadow-xl relative z-10 bg-white transition-transform duration-500 group-hover:scale-105">
                                        <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback className="bg-o-slate-50 text-o-indigo-600 text-4xl font-serif">
                                            {profile.name.slice(0, 2)}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>

                                <h1 className="text-3xl font-serif font-bold text-o-slate-900 mb-2 tracking-tight">{profile.name}</h1>
                                <p className="text-sm font-semibold text-o-indigo-600 mb-6 uppercase tracking-widest">{profile.headline}</p>

                                <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-5 text-sm text-o-slate-600 leading-relaxed text-left border border-white shadow-inner mb-6">
                                    {profile.bio}
                                </div>

                                {/* Network Links with Slide Arrow */}
                                {profile.links && profile.links.length > 0 && (
                                    <div className="flex flex-col gap-2">
                                        {profile.links.map((link, i) => (
                                            <a 
                                                key={i} 
                                                href={link.url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="px-5 py-3 bg-white/60 hover:bg-white rounded-xl border border-white shadow-sm hover:shadow-md text-o-slate-700 text-sm font-medium flex items-center justify-between transition-all group/link"
                                            >
                                                {link.title}
                                                <div className="w-6 h-6 rounded-full bg-o-slate-100 flex items-center justify-center group-hover/link:bg-o-indigo-600 group-hover/link:text-white transition-colors">
                                                    <ArrowRight className="w-3 h-3 group-hover/link:-rotate-45 transition-transform duration-300" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </MagneticCard>

                        {/* Expertise / Skills Card */}
                        {profile.skills && profile.skills.length > 0 && (
                            <MagneticCard className="rounded-2xl">
                                <div className="spatial-glass rounded-2xl p-6 border border-white">
                                    <h3 className="font-semibold text-o-slate-800 mb-4 flex items-center gap-2 font-serif text-lg">
                                        <BookMarked className="w-5 h-5 text-o-indigo-500" />
                                        Core Competencies
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.skills.map((skill, i) => (
                                            <span key={i} className="expertise-badge px-3 py-1.5 bg-white/80 text-o-slate-600 text-xs font-bold rounded-lg border border-o-slate-200 cursor-default shadow-sm backdrop-blur-md">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </MagneticCard>
                        )}
                    </aside>

                    {/* === CENTER (Widgets & Content) === */}
                    <div className="lg:col-span-6 space-y-8 stagger-2 min-w-0">
                        {profile.parsedWidgetSettings && (
                            <MagneticCard className="rounded-[2.5rem]">
                                <section className="spatial-glass rounded-[2.5rem] p-6 md:p-10 border border-white">
                                    <header className="flex items-center justify-between mb-10 pb-6 border-b border-o-slate-200/50">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-gradient-to-br from-o-indigo-100 to-blue-100 rounded-2xl shadow-inner border border-white">
                                                <Lightbulb className="w-7 h-7 text-o-indigo-600" />
                                            </div>
                                            <div>
                                                <h2 className="text-3xl font-serif font-bold text-o-slate-900 tracking-tight">Knowledge Hub</h2>
                                                <p className="text-sm text-o-slate-500 font-medium mt-1">Interactive Learning Architecture</p>
                                            </div>
                                        </div>
                                    </header>
                                    
                                    <div className="relative">
                                        <WidgetRenderer
                                            settings={profile.parsedWidgetSettings}
                                            products={profile.products || []}
                                            username={profile.username}
                                            spacing="lg"
                                            themeName="eduflow" // Akan prompt ile tema uyumu sağlanabilir
                                        />
                                    </div>
                                </section>
                            </MagneticCard>
                        )}
                    </div>

                    {/* === RIGHT SIDEBAR (Actions) === */}
                    <aside className="lg:col-span-3 space-y-6 stagger-3">
                        {/* Premium Spatial CTA Card */}
                        <MagneticCard className="rounded-[2rem]">
                            <div className="relative overflow-hidden rounded-[2rem] p-8 text-white text-center shadow-2xl group border border-white/20 h-full flex flex-col justify-center">
                                <div className="absolute inset-0 bg-gradient-to-br from-o-indigo-600 via-blue-600 to-cyan-500 z-0" />
                                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-overlay z-0" />
                                
                                {/* Orbiting Light inside CTA */}
                                <div className="absolute top-[-50%] right-[-50%] w-[200%] h-[200%] bg-gradient-to-b from-white/20 to-transparent rounded-full blur-3xl animate-[spin_10s_linear_infinite] pointer-events-none z-0" />

                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mb-6 border border-white/30 shadow-[0_10px_30px_rgba(0,0,0,0.2)] group-hover:scale-110 transition-transform duration-500">
                                        <Calendar className="w-8 h-8 text-white drop-shadow-md" />
                                    </div>
                                    <h3 className="font-serif font-bold text-3xl mb-3 drop-shadow-sm">Office Hours</h3>
                                    <p className="text-o-indigo-50 text-sm mb-8 leading-relaxed font-medium">
                                        Reserve a dedicated time slot for mentorship, code review, or deep academic dives.
                                    </p>
                                    <Button
                                        onClick={() => setShowBooking(true)}
                                        className="w-full bg-white text-o-indigo-700 hover:bg-o-slate-50 hover:scale-[1.03] transition-all font-bold h-14 rounded-2xl shadow-[0_15px_30px_-10px_rgba(0,0,0,0.3)] text-base"
                                    >
                                        View Availability
                                    </Button>
                                </div>
                            </div>
                        </MagneticCard>

                        <div className="spatial-glass rounded-2xl p-6 text-center border border-white">
                            <Sparkles className="w-6 h-6 mx-auto text-amber-400 mb-3 animate-pulse" />
                            <h4 className="text-xs font-bold text-o-slate-800 uppercase tracking-widest mb-1">Status Active</h4>
                            <p className="text-xs text-o-slate-500 font-medium">Accepting new participants for the current cohort.</p>
                        </div>
                    </aside>

                </main>

                <footer className="mt-auto border-t border-white/80 bg-white/40 backdrop-blur-2xl py-10 text-center text-o-slate-500 text-sm relative z-10">
                    <p className="mb-4 font-medium tracking-wide">© {new Date().getFullYear()} {profile.name} — Spatial Cognitive Architecture</p>
                    <Branding className="opacity-70 hover:opacity-100 transition-opacity" />
                </footer>

                {/* --- INTELLIGENT CHAT ORB --- */}
                <div className="fixed bottom-8 right-8 z-50 stagger-3">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        aria-label={isChatOpen ? "Close Assistant" : "Open Assistant"}
                        className={`w-16 h-16 rounded-full transition-all duration-500 flex items-center justify-center border-2 border-white relative ${
                            isChatOpen
                                ? 'bg-white text-o-indigo-600 rotate-90 scale-95 shadow-lg'
                                : 'bg-gradient-to-br from-o-indigo-600 to-blue-500 text-white hover:scale-110 shadow-[0_15px_40px_rgba(79,70,229,0.5)] ai-orb'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* --- CHAT MODAL --- */}
                {isChatOpen && (
                    <div className="fixed inset-0 z-40 flex items-end justify-end pointer-events-none sm:p-8">
                        <div 
                            className="absolute inset-0 bg-o-slate-900/10 backdrop-blur-md pointer-events-auto transition-opacity animate-in fade-in duration-300"
                            onClick={() => setIsChatOpen(false)}
                            aria-hidden="true"
                        />
                        
                        <aside className="relative z-50 w-full h-[85vh] sm:h-[700px] sm:w-[420px] bg-white/95 backdrop-blur-3xl sm:rounded-[2.5rem] rounded-t-[2.5rem] overflow-hidden flex flex-col pointer-events-auto animate-in slide-in-from-bottom-12 fade-in duration-500 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.3)] border border-white">
                            
                            <header className="px-8 py-6 border-b border-o-slate-100 flex items-center justify-between bg-gradient-to-b from-o-indigo-50/50 to-transparent">
                                <div className="flex items-center gap-4">
                                    <div className="relative flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm border border-o-slate-100">
                                        <div className="w-3 h-3 rounded-full bg-o-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)] relative z-10" />
                                        <div className="absolute inset-0 rounded-full bg-o-indigo-400 animate-ping opacity-40" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-o-slate-800 text-base">Neural Assistant</h3>
                                        <p className="text-xs text-o-indigo-600 font-semibold tracking-wide uppercase mt-0.5">Online & Ready</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsChatOpen(false)} className="sm:hidden p-2 text-o-slate-400 hover:text-o-indigo-600 transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </header>

                            <div className="flex-1 overflow-hidden relative bg-transparent">
                                <WidgetThemeProvider themeName="eduflow">
                                    <ChatInterface
                                        username={profile.username}
                                        userName={profile.name}
                                        avatarUrl={profile.avatarUrl || undefined}
                                        onBookingIntent={() => setShowBooking(true)}
                                        transparent={true}
                                    />
                                </WidgetThemeProvider>
                            </div>
                        </aside>
                    </div>
                )}

                <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} hostUsername={profile.username} hostName={profile.name} />
                
            </div>
        </SessionProvider>
    );
}
