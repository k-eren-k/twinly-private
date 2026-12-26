"use client";

import { useState, useEffect, memo } from "react";
import { SessionProvider } from "next-auth/react";
import {
    Github, Music, ExternalLink, Share2,
    MessageCircle, Sparkles, Radio, Zap,
    Fingerprint, Power, AtSign, ChevronRight, Layout,
    Cpu, Activity, ShieldCheck, X
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link { title: string; url: string; icon?: string; }
interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

const getLinkIcon = (title: string) => {
    const lower = (title || '').toLowerCase();
    if (lower.includes('github')) return <Github className="w-5 h-5" />;
    if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-5 h-5" />;
    if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-5 h-5" />;
    return <ExternalLink className="w-5 h-5" />;
};

export function NeumorphicNexus({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    if (!mounted) return null;

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{ __html: `
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@500&display=swap');

                :root {
                    --bg: #e0e5ec;
                    --text: #31344b;
                    --s-light: #ffffff;
                    --s-dark: #a3b1c6;
                    --accent: #6366f1;
                }
                .dark {
                    --bg: #1a1c20;
                    --text: #e2e8f0;
                    --s-light: #24272d;
                    --s-dark: #101114;
                    --accent: #818cf8;
                }

                .nexus-container {
                    background-color: var(--bg);
                    font-family: 'Plus Jakarta Sans', sans-serif;
                    color: var(--text);
                }

                .neu-flat {
                    background: var(--bg);
                    box-shadow: 8px 8px 16px var(--s-dark), -8px -8px 16px var(--s-light);
                    border-radius: 32px;
                    border: 1px solid rgba(255,255,255,0.05);
                }

                .neu-inset {
                    background: var(--bg);
                    box-shadow: inset 6px 6px 12px var(--s-dark), inset -6px -6px 12px var(--s-light);
                    border-radius: 24px;
                }

                .neu-btn {
                    background: var(--bg);
                    box-shadow: 6px 6px 12px var(--s-dark), -6px -6px 12px var(--s-light);
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                }
                .neu-btn:active {
                    box-shadow: inset 4px 4px 8px var(--s-dark), inset -4px -4px 8px var(--s-light);
                    transform: scale(0.98);
                }

                .dot-matrix {
                    background-image: radial-gradient(var(--s-dark) 1px, transparent 1px);
                    background-size: 30px 30px;
                    opacity: 0.15;
                }

                .mono-label {
                    font-family: 'JetBrains Mono', monospace;
                    font-size: 10px;
                    letter-spacing: 0.1em;
                }

                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee { animation: marquee 30s linear infinite; }
                
                .void-scroll::-webkit-scrollbar { width: 5px; }
                .void-scroll::-webkit-scrollbar-track { background: var(--bg); border-radius: 10px; }
                .void-scroll::-webkit-scrollbar-thumb { background: var(--s-dark); border-radius: 10px; }
            `}} />

            <div suppressHydrationWarning className="nexus-container min-h-screen w-full relative overflow-x-clip transition-colors duration-500 pb-32">
                
                {/* --- BACKGROUND ELEMENTS --- */}
                <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />
                <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] bg-o-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

                {/* --- TOP HUD (NAVIGATION) --- */}
                <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-6xl z-50 flex justify-between items-center px-6 py-3 neu-flat !bg-opacity-80 backdrop-blur-md">
                    <div className="flex items-center gap-4">
                        <div className="neu-inset p-2">
                            <Cpu className="w-4 h-4 text-o-indigo-500" />
                        </div>
                        <div className="hidden sm:flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 leading-none mb-1">Nexus_Core</span>
                            <span className="mono-label font-bold text-o-indigo-500">v.4.0.2_STABLE</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex gap-2 mr-4">
                            <div className="neu-inset px-3 py-1 flex items-center gap-2">
                                <Activity className="w-3 h-3 text-o-emerald-500" />
                                <span className="mono-label">LAT: 12MS</span>
                            </div>
                            <div className="neu-inset px-3 py-1 flex items-center gap-2">
                                <ShieldCheck className="w-3 h-3 text-o-indigo-500" />
                                <span className="mono-label">ENC: AES-256</span>
                            </div>
                        </div>
                        <div className="w-10 h-10 neu-btn rounded-full flex items-center justify-center">
                            <ThemeToggle />
                        </div>
                    </div>
                </nav>

                <main className="max-w-6xl mx-auto pt-36 px-6 grid grid-cols-1 md:grid-cols-12 gap-8">

                    {/* --- LEFT: IDENTITY CLUSTER --- */}
                    <section className="md:col-span-8 flex flex-col gap-8">
                        <div className="neu-flat p-8 md:p-12 relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                                <div className="relative">
                                    <div className="w-36 h-36 md:w-48 md:h-48 neu-inset p-3 flex items-center justify-center">
                                        <Avatar className="w-full h-full rounded-[40px] shadow-sm">
                                            <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                            <AvatarFallback className="text-4xl font-bold bg-transparent text-o-indigo-500">{profile.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                    </div>
                                    <div className="absolute -bottom-2 -right-2 w-12 h-12 neu-btn rounded-2xl flex items-center justify-center text-o-indigo-500">
                                        <Fingerprint className="w-6 h-6" />
                                    </div>
                                </div>

                                <div className="text-center md:text-left flex-1">
                                    <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter leading-tight">{profile.name}</h1>
                                        <div className="w-3 h-3 rounded-full bg-o-emerald-500 animate-pulse mt-2 shadow-[0_0_10px_#10b981]" />
                                    </div>
                                    <div className="flex items-center justify-center md:justify-start gap-2 mb-6">
                                        <span className="mono-label text-o-indigo-500 font-bold bg-o-indigo-500/5 px-2 py-0.5 rounded">@{profile.username}</span>
                                        <span className="w-1 h-1 rounded-full bg-current opacity-20" />
                                        <span className="mono-label opacity-40">PROTOCOL_USR_01</span>
                                    </div>
                                    <div className="neu-inset px-6 py-4 rounded-[20px] text-base font-semibold italic opacity-80 inline-block border border-white/10">
                                        "{profile.headline || "Digital Architect"}"
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SKILLS MARQUEE */}
                        <div className="neu-inset p-6 overflow-hidden relative">
                            <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[var(--bg)] to-transparent z-10" />
                            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[var(--bg)] to-transparent z-10" />
                            <div className="animate-marquee whitespace-nowrap flex gap-12 items-center text-xs font-bold uppercase tracking-[0.3em] opacity-40">
                                {[...profile.skills, ...profile.skills].map((skill, i) => (
                                    <div key={i} className="flex items-center gap-4 group">
                                        <Zap className="w-4 h-4 text-o-indigo-500 transition-transform group-hover:scale-125" /> 
                                        {skill}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* --- RIGHT: DATA MODULE --- */}
                    <section className="md:col-span-4 flex flex-col gap-8">
                        <div className="neu-flat p-8 flex-1 flex flex-col">
                            <div className="flex items-center gap-3 mb-6 opacity-30">
                                <Radio className="w-4 h-4" />
                                <span className="mono-label font-black">LOG_SYSTEM_BIO</span>
                            </div>
                            <p className="text-base leading-relaxed font-medium opacity-70 mb-10">
                                {profile.bio || "No data stream available for this unit..."}
                            </p>
                            
                            <div className="mt-auto pt-6 border-t border-black/5">
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    className="w-full neu-btn bg-o-indigo-500 text-white hover:bg-o-indigo-600 border-none h-16 rounded-[24px] font-bold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-3 group"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Initiate Handshake
                                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* --- LINKS CLUSTER --- */}
                    <section className="md:col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {profile.links.map((link, index) => (
                            <a
                                key={index}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="neu-btn p-8 flex flex-col items-center justify-center gap-5 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-o-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="neu-inset p-5 text-o-indigo-500 group-hover:scale-110 transition-transform duration-300">
                                    {getLinkIcon(link.title)}
                                </div>
                                <div className="flex flex-col items-center text-center">
                                    <span className="font-bold text-xs uppercase tracking-[0.2em]">{link.title}</span>
                                    <span className="mono-label opacity-20 mt-1">LINK_EXT_PROT</span>
                                </div>
                            </a>
                        ))}
                    </section>

                    {/* --- WIDGET RENDERER --- */}
                    {profile.parsedWidgetSettings && (
                        <section className="md:col-span-12 mt-4">
                            <div className="neu-flat p-2 md:p-6">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="lg"
                                    themeName="neumorphicnexus"
                                />
                            </div>
                        </section>
                    )}
                </main>

                {/* --- CHAT SYSTEM (MİMARİ DÜZELTME) --- */}
                <div className="fixed bottom-10 right-10 z-[60] flex flex-col items-end gap-6">
                    {isChatOpen && (
                        <div className="neu-flat w-[92vw] md:w-[450px] h-[75vh] md:h-[650px] overflow-hidden flex flex-col mb-4 animate-in slide-in-from-bottom-10 fade-in duration-500">
                            {/* Chat Header */}
                            <div className="shrink-0 px-8 py-6 border-b border-black/5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="neu-inset p-2">
                                        <MessageCircle className="w-4 h-4 text-o-indigo-500" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 leading-none mb-1">Active_Session</span>
                                        <span className="mono-label font-bold">Neural_Concierge</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsChatOpen(false)} 
                                    className="w-10 h-10 neu-btn rounded-full flex items-center justify-center text-xs font-bold opacity-40 hover:opacity-100 hover:text-red-500"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* MİMARİ OLARAK DÜZELTİLMİŞ CHAT ALANI */}
                            <div className="flex-1 min-h-0 w-full relative bg-[var(--bg)] p-4">
                                <div className="neu-inset w-full h-full overflow-hidden flex flex-col relative">
                                    <div className="absolute inset-0 dot-matrix opacity-[0.05] pointer-events-none" />
                                    <WidgetThemeProvider themeName="neumorphicnexus">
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

                            {/* Chat Footer */}
                            <div className="shrink-0 p-6 bg-[var(--bg)] border-t border-black/5">
                                <span className="mono-label block text-center opacity-30 italic">END_OF_LINE_ENCRYPTED_SESSION</span>
                            </div>
                        </div>
                    )}

                    {/* Chat Toggle Button */}
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`h-20 w-20 rounded-full neu-btn flex items-center justify-center transition-all duration-500 relative group ${isChatOpen ? 'neu-inset text-o-indigo-500 rotate-90' : 'text-current hover:text-o-indigo-500'}`}
                    >
                        {!isChatOpen && <div className="absolute -top-1 -right-1 w-5 h-5 bg-o-indigo-500 rounded-full animate-bounce flex items-center justify-center shadow-lg border-4 border-[var(--bg)]">
                            <span className="text-[8px] text-white font-black">!</span>
                        </div>}
                        <Power className={`w-8 h-8 transition-transform group-hover:scale-110 ${isChatOpen ? 'opacity-100' : 'opacity-70'}`} />
                    </button>
                </div>

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                {/* Integrated Branding */}
                <Branding left className="bottom-8 left-10 opacity-40 hover:opacity-100 transition-opacity" />
            </div>
        </SessionProvider>
    );
}
