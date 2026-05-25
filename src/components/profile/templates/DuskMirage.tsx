"use client";

import React, { useState, useEffect, useRef, memo, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageSquare, X, Sun, MapPin, Send } from "lucide-react";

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
 * Performanslı Parallax Arka Plan (Sıfır Re-render)
 * Scroll olaylarını React state yerine doğrudan DOM Node'larına yansıtır (60 FPS).
 */
const ParallaxBackground = memo(() => {
    const sunRef = useRef<HTMLDivElement>(null);
    const cloud1Ref = useRef<HTMLDivElement>(null);
    const cloud2Ref = useRef<HTMLDivElement>(null);
    const mountainRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        let ticking = false;
        
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const y = window.scrollY;
                    if (sunRef.current) sunRef.current.style.transform = `translateY(${y * 0.15}px)`;
                    if (cloud1Ref.current) cloud1Ref.current.style.transform = `translate(${y * 0.05}px, ${y * 0.2}px)`;
                    if (cloud2Ref.current) cloud2Ref.current.style.transform = `translateY(${y * 0.12}px)`;
                    if (mountainRef.current) mountainRef.current.style.transform = `translateY(${y * 0.05}px)`;
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            {/* Cinematic Noise/Grain Overlay */}
            <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-[url('/noise.svg')]" />
            
            {/* Sun/Moon */}
            <div
                ref={sunRef}
                className="absolute w-64 h-64 rounded-full mix-blend-screen"
                style={{
                    background: 'radial-gradient(circle, #e8a87c 0%, rgba(232, 168, 124, 0) 70%)',
                    top: '10%', right: '10%',
                    animation: 'pulse-glow 6s ease-in-out infinite',
                    willChange: 'transform'
                }}
            />

            {/* Floating Clouds/Mist */}
            <div
                ref={cloud1Ref}
                className="absolute w-[40rem] h-40 rounded-full blur-3xl opacity-30 mix-blend-screen"
                style={{
                    background: 'linear-gradient(90deg, #c4705a, #8b4a54)',
                    top: '25%', left: '-15%',
                    animation: 'drift 25s ease-in-out infinite',
                    willChange: 'transform'
                }}
            />
            <div
                ref={cloud2Ref}
                className="absolute w-80 h-32 rounded-full blur-3xl opacity-20 mix-blend-screen"
                style={{
                    background: 'linear-gradient(90deg, #e8a87c, #c4705a)',
                    top: '45%', right: '-5%',
                    animation: 'drift 18s ease-in-out infinite reverse',
                    willChange: 'transform'
                }}
            />

            {/* Mountain silhouettes */}
            <svg
                ref={mountainRef}
                className="absolute bottom-0 w-full h-48 md:h-64 opacity-40 mix-blend-multiply"
                preserveAspectRatio="none"
                viewBox="0 0 1440 320"
                style={{ willChange: 'transform' }}
            >
                <path fill="#0d0d1a" d="M0,256L48,240C96,224,192,192,288,181.3C384,171,480,181,576,208C672,235,768,277,864,272C960,267,1056,213,1152,192C1248,171,1344,181,1392,186.7L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
            </svg>
        </div>
    );
});
ParallaxBackground.displayName = "ParallaxBackground";

// --- MAIN ARCHITECTURE ---
export function DuskMirage({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null; // Hydration güvenliği

    return (
        <SessionProvider>
            {/* INJECTED GLOBAL STYLES */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Outfit:wght@300;400;500;600;700&display=swap');

                .font-serif { font-family: 'Cormorant Garamond', serif; }
                .font-sans { font-family: 'Outfit', sans-serif; }

                @keyframes drift {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    25% { transform: translateY(-15px) translateX(10px); }
                    50% { transform: translateY(-5px) translateX(-10px); }
                    75% { transform: translateY(-20px) translateX(5px); }
                }

                @keyframes pulse-glow {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.05); }
                }

                .dusk-gradient {
                    background: linear-gradient(180deg, #0d0d1a 0%, #1a1a2e 15%, #2d1f3d 30%, #4a2c4a 45%, #6b3a50 60%, #8b4a54 75%, #c4705a 90%, #e8a87c 100%);
                    background-attachment: fixed;
                }

                .warm-glass {
                    background: linear-gradient(135deg, rgba(232, 168, 124, 0.08) 0%, rgba(139, 74, 84, 0.05) 100%);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(232, 168, 124, 0.15);
                    box-shadow: 0 30px 60px -10px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1);
                }

                .sunset-text {
                    background: linear-gradient(90deg, #fcd3b6, #e8a87c, #c4705a);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .link-warm { transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
                .link-warm:hover {
                    background: rgba(232, 168, 124, 0.12);
                    transform: translateX(8px);
                    border-color: rgba(232, 168, 124, 0.3);
                }
            `}} />

            <div className="min-h-screen dusk-gradient text-white font-sans selection:bg-[#e8a87c]/30 selection:text-white relative flex flex-col">
                
                <ParallaxBackground />

                {/* --- HEADER --- */}
                <header className="fixed top-0 left-0 right-0 z-40 p-6 md:p-8 transition-all duration-300 bg-gradient-to-b from-[#0d0d1a]/80 to-transparent">
                    <nav className="max-w-5xl mx-auto flex justify-between items-center" aria-label="Global Navigation">
                        <div className="flex items-center gap-2 text-sm text-white/60 tracking-widest uppercase">
                            <MapPin className="w-4 h-4 text-[#e8a87c]" />
                            <span>Dreamscape</span>
                        </div>
                        <Sun className="w-5 h-5 text-[#e8a87c] animate-[spin_20s_linear_infinite]" />
                    </nav>
                </header>

                {/* --- MAIN CONTENT --- */}
                <main className="relative z-10 pt-32 pb-40 px-5 flex-1 w-full animate-in fade-in duration-1000">
                    <div className="max-w-3xl mx-auto">
                        
                        {/* Profile Card */}
                        <article className="warm-glass rounded-[2rem] p-8 md:p-14 mb-12 relative overflow-hidden group">
                            {/* Inner subtle glow */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-[#e8a87c]/30 to-transparent" />

                            {/* Avatar Section */}
                            <div className="flex justify-center mb-10">
                                <div className="relative">
                                    <div className="absolute -inset-4 rounded-full bg-gradient-to-br from-[#e8a87c] to-[#8b4a54] opacity-40 blur-xl group-hover:opacity-60 transition-opacity duration-700" />
                                    <Avatar className="relative w-32 h-32 border-[3px] border-[#e8a87c]/30 shadow-2xl">
                                        <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                        <AvatarFallback className="text-5xl font-serif italic bg-gradient-to-br from-[#4a2c4a] to-[#2d1f3d] text-[#e8a87c]">
                                            {profile.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                            </div>

                            {/* Identity Section */}
                            <div className="text-center">
                                <h1 className="font-serif text-5xl md:text-7xl mb-4 tracking-tight drop-shadow-xl">
                                    <span className="sunset-text italic pr-2">{profile.name}</span>
                                </h1>

                                {profile.headline && (
                                    <p className="text-lg md:text-xl text-white/70 mb-8 font-light max-w-lg mx-auto tracking-wide">
                                        {profile.headline}
                                    </p>
                                )}
                            </div>

                            {/* Bio (Quote Style) */}
                            {profile.bio && (
                                <div className="relative py-8 mb-10">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-px bg-[#e8a87c]/30" />
                                    <p className="font-serif text-2xl md:text-3xl text-center text-white/90 italic leading-relaxed">
                                        &ldquo;{profile.bio}&rdquo;
                                    </p>
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-px bg-[#e8a87c]/30" />
                                </div>
                            )}

                            {/* Skills Tags */}
                            {profile.skills && profile.skills.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-3 mb-12">
                                    {profile.skills.map((skill, i) => (
                                        <span
                                            key={i}
                                            className="px-5 py-2 rounded-full text-xs uppercase tracking-widest font-medium text-[#fcd3b6] bg-black/20 border border-[#e8a87c]/20 hover:bg-[#e8a87c]/20 hover:border-[#e8a87c]/40 transition-all cursor-default backdrop-blur-md"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* CTA Button */}
                            <div className="text-center">
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    className="bg-gradient-to-r from-[#e8a87c] to-[#c4705a] text-[#0d0d1a] font-semibold text-lg px-10 py-7 rounded-full hover:shadow-[0_15px_40px_-10px_rgba(232,168,124,0.6)] transition-all hover:scale-105"
                                >
                                    <Send className="w-5 h-5 mr-3" />
                                    Initiate Contact
                                </Button>
                            </div>
                        </article>

                        {/* Navigation Links */}
                        {profile.links && profile.links.length > 0 && (
                            <nav className="space-y-4" aria-label="Social Links">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="h-px bg-gradient-to-r from-transparent to-[#e8a87c]/30 flex-1" />
                                    <p className="text-xs uppercase tracking-[0.4em] text-[#e8a87c]/70 text-center">
                                        Explore Universe
                                    </p>
                                    <div className="h-px bg-gradient-to-l from-transparent to-[#e8a87c]/30 flex-1" />
                                </div>

                                {profile.links.map((link, index) => (
                                    <a
                                        key={index}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link-warm warm-glass rounded-[1.5rem] px-8 py-6 flex items-center justify-between group border border-transparent"
                                        aria-label={`Visit my ${link.title}`}
                                    >
                                        <div className="flex items-center gap-6">
                                            <span className="text-3xl font-serif italic text-[#e8a87c]/50 group-hover:text-[#e8a87c] transition-colors">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                            <span className="text-lg tracking-wide text-white/90 group-hover:text-white transition-colors">{link.title}</span>
                                        </div>
                                        <ArrowUpRight className="w-6 h-6 text-white/20 group-hover:text-[#e8a87c] transition-all group-hover:rotate-12" />
                                    </a>
                                ))}
                            </nav>
                        )}

                        {/* DYNAMIC WIDGETS */}
                        {profile.parsedWidgetSettings && (
                            <section className="mt-16" aria-label="Interactive Widgets">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="lg"
                                    themeName="duskmirage"
                                />
                            </section>
                        )}
                    </div>
                </main>

                {/* --- FLOATING CHAT FAB --- */}
                <div className="fixed bottom-6 right-6 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        aria-label={isChatOpen ? "Close chat" : "Open chat"}
                        className={`w-16 h-16 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition-all duration-500 flex items-center justify-center ${
                            isChatOpen
                                ? 'bg-white/10 backdrop-blur-xl border border-white/20 text-white rotate-90'
                                : 'bg-gradient-to-br from-[#e8a87c] to-[#c4705a] text-[#0d0d1a] hover:scale-110 hover:shadow-[0_15px_40px_rgba(232,168,124,0.4)]'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* --- RESPONSIVE CHAT MODAL --- */}
                {isChatOpen && (
                    <div className="fixed inset-0 z-40 flex items-end justify-end pointer-events-none md:p-6 lg:p-10">
                        {/* Backdrop (Mobile only click-to-close) */}
                        <div 
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto transition-opacity"
                            onClick={() => setIsChatOpen(false)}
                            aria-hidden="true"
                        />
                        
                        {/* Chat Container (Full screen mobile, Floating panel desktop) */}
                        <aside className="relative z-50 w-full h-[85vh] md:h-[600px] md:w-[400px] md:max-h-[calc(100vh-8rem)] warm-glass rounded-t-3xl md:rounded-3xl overflow-hidden flex flex-col pointer-events-auto animate-in slide-in-from-bottom-full md:slide-in-from-bottom-12 fade-in duration-500 shadow-[0_20px_60px_rgba(0,0,0,0.6)] border-t border-[#e8a87c]/30 md:border">
                            
                            {/* Header */}
                            <header className="px-6 py-5 border-b border-[#e8a87c]/10 flex items-center justify-between bg-black/20 backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-2.5 h-2.5 rounded-full bg-[#e8a87c] shadow-[0_0_10px_#e8a87c]" />
                                        <div className="absolute inset-0 rounded-full bg-[#e8a87c] animate-ping opacity-50" />
                                    </div>
                                    <span className="font-serif italic text-xl text-[#fcd3b6]">AI Concierge</span>
                                </div>
                                {/* Mobile close button inside header */}
                                <button onClick={() => setIsChatOpen(false)} className="md:hidden p-2 text-white/50 hover:text-white">
                                    <X className="w-5 h-5" />
                                </button>
                            </header>

                            {/* Chat Body */}
                            <div className="flex-1 overflow-hidden relative bg-black/10">
                                <WidgetThemeProvider themeName="duskmirage">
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

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="bottom-6 opacity-60 hover:opacity-100 transition-opacity z-20" />
            </div>
        </SessionProvider>
    );
}
