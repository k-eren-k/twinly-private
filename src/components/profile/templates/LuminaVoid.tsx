"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import {
    Github, Music, ExternalLink, Share2,
    MessageSquare, Sparkles, Layers,
    Fingerprint, Monitor, X, ArrowRight, Activity
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product, ProfileData } from "@/lib/widget-types";

// State Enum for better architectural control
type ViewState = 'home' | 'bio' | 'chat';

export function LuminaVoid({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [view, setView] = useState<ViewState>('home');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const getLinkIcon = (title: string) => {
        const lower = (title || '').toLowerCase();
        if (lower.includes('github')) return <Github className="w-4 h-4" />;
        if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-4 h-4" />;
        if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-4 h-4" />;
        return <ExternalLink className="w-4 h-4" />;
    };

    if (!mounted) return null;

    return (
        <SessionProvider>
            {/* SPATIAL CSS INJECTION */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes aurora {
                    0% { transform: rotate(0deg) scale(1); filter: hue-rotate(0deg); }
                    50% { transform: rotate(180deg) scale(1.2); filter: hue-rotate(30deg); }
                    100% { transform: rotate(360deg) scale(1); filter: hue-rotate(0deg); }
                }
                @keyframes pulse-ring {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 20px rgba(139, 92, 246, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
                }
                .bg-void { background-color: #030305; }
                .aurora-blob {
                    position: absolute;
                    filter: blur(80px);
                    opacity: 0.4;
                    animation: aurora 20s infinite linear;
                    pointer-events: none;
                    mix-blend-mode: screen;
                }
                .glass-pill {
                    background: rgba(15, 15, 20, 0.6);
                    backdrop-filter: blur(32px);
                    -webkit-backdrop-filter: blur(32px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1);
                }
                .glass-panel {
                    background: rgba(10, 10, 15, 0.85);
                    backdrop-filter: blur(40px);
                    -webkit-backdrop-filter: blur(40px);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05);
                }
                /* Custom Scrollbar for Bio/Chat */
                .void-scroll::-webkit-scrollbar { width: 6px; }
                .void-scroll::-webkit-scrollbar-track { background: transparent; }
                .void-scroll::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 10px; }
                .void-scroll::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.6); }
            `}} />

            {/* MAIN WRAPPER: 100dvh prevents mobile browser bar issues */}
            <div suppressHydrationWarning className="h-[100dvh] w-full bg-void text-white font-sans overflow-hidden relative selection:bg-o-violet-500/30">

                {/* --- 1. BACKGROUND ENVIRONMENT --- */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                    {/* Aurora Blobs */}
                    <div className="aurora-blob w-[60vw] h-[60vw] md:w-[40vw] md:h-[40vw] bg-o-violet-600/30 rounded-full top-[-10%] left-[-10%]" />
                    <div className="aurora-blob w-[50vw] h-[50vw] md:w-[30vw] md:h-[30vw] bg-o-fuchsia-600/20 rounded-full bottom-[-10%] right-[-10%]" style={{ animationDirection: 'reverse', animationDuration: '25s' }} />
                    <div className="aurora-blob w-[40vw] h-[40vw] md:w-[20vw] md:h-[20vw] bg-o-indigo-600/30 rounded-full top-[40%] left-[40%]" style={{ animationDuration: '15s' }} />

                    {/* Noise & Vignette */}
                    <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.15] mix-blend-overlay" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#030305_100%)] opacity-80" />
                </div>

                {/* --- 2. HOME VIEW (Main Identity) --- */}
                <main
                    className={`absolute inset-0 z-10 w-full h-full flex flex-col items-center justify-center p-6 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]
                    ${view !== 'home' ? 'scale-90 opacity-0 pointer-events-none blur-md' : 'scale-100 opacity-100 blur-0'}`}
                >
                    <div className="flex flex-col items-center text-center max-w-3xl mx-auto w-full -mt-20">
                        {/* Avatar Eclipse */}
                        <div className="relative mb-10">
                            <div className="absolute inset-0 rounded-full bg-o-violet-500 blur-2xl opacity-40 animate-[pulse-ring_4s_cubic-bezier(0.4,0,0.6,1)_infinite]" />
                            <Avatar className="w-32 h-32 md:w-44 md:h-44 border border-white/20 shadow-2xl relative z-10 bg-[#05050A]">
                                <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                <AvatarFallback className="bg-transparent text-white text-5xl font-extralight">{profile.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 bg-black/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2 z-20">
                                <span className="w-2 h-2 rounded-full bg-o-violet-500 shadow-[0_0_10px_#8b5cf6] animate-pulse" />
                                <span className="text-[9px] font-bold tracking-widest text-white/80 uppercase">System Active</span>
                            </div>
                        </div>

                        {/* Typography */}
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 mb-6 drop-shadow-sm">
                            {profile.name}
                        </h1>
                        <p className="text-lg md:text-2xl text-white/50 font-light tracking-wide max-w-xl mx-auto leading-relaxed mb-10">
                            {profile.headline}
                        </p>

                        {/* Action Primary */}
                        <Button
                            onClick={() => setShowBooking(true)}
                            className="bg-white hover:bg-white/90 text-black rounded-full h-14 px-8 text-sm font-bold uppercase tracking-widest shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] transition-all duration-300 hover:-translate-y-1"
                        >
                            <Sparkles className="w-4 h-4 mr-2" /> Init Connection
                        </Button>
                    </div>
                </main>

                {/* --- 3. BIO & WIDGETS VIEW (Spatial Modal) --- */}
                <div
                    className={`absolute inset-0 z-20 flex justify-center items-start pt-8 pb-32 md:py-16 px-4 md:px-8 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]
                    ${view === 'bio' ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-24 pointer-events-none'}`}
                >
                    <div className="w-full max-w-4xl max-h-full glass-panel rounded-[2.5rem] flex flex-col overflow-hidden relative">
                        {/* Header */}
                        <div className="shrink-0 h-20 border-b border-white/5 flex items-center justify-between px-8 bg-black/20">
                            <div className="flex items-center gap-3">
                                <Fingerprint className="w-5 h-5 text-o-violet-400" />
                                <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Identity Matrix</span>
                            </div>
                            <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto void-scroll p-8 md:p-12">
                            {profile.bio && (
                                <div className="mb-12">
                                    <h2 className="text-[10px] font-bold uppercase tracking-widest text-o-violet-400/60 mb-4">Core Directive</h2>
                                    <p className="text-xl md:text-2xl font-light leading-relaxed text-white/90">
                                        {profile.bio}
                                    </p>
                                </div>
                            )}

                            <div className="mb-12">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-o-violet-400/60 mb-4">Capabilities</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill, i) => (
                                        <div key={i} className="px-4 py-2 rounded-full bg-white/[0.03] border border-white/5 text-xs text-white/70 hover:bg-o-violet-500/10 hover:border-o-violet-500/30 transition-colors cursor-default">
                                            {skill}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* DYNAMIC WIDGETS */}
                            {profile.parsedWidgetSettings && (
                                <div className="pt-8 border-t border-white/5">
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-o-violet-400/60 mb-6">Modules</h3>
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="luminavoid" // Tema config'inin karanlık ve bordersız olduğuna emin ol
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- 4. CHAT VIEW (Floating Panel) --- */}
                {/* Desktop: Sağ altta yüzen panel. Mobil: Alttan çıkan çekmece */}
                <div
                    className={`absolute z-30 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]
                    md:bottom-28 md:right-8 md:w-[400px] md:h-[600px] 
                    bottom-0 left-0 w-full h-[75dvh] md:rounded-[2.5rem] rounded-t-[2.5rem] glass-panel flex flex-col overflow-hidden
                    ${view === 'chat' ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-full md:translate-y-8 pointer-events-none'}`}
                >
                    {/* Chat Header */}
                    <div className="shrink-0 h-16 border-b border-white/5 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-o-violet-600 to-o-fuchsia-600 flex items-center justify-center">
                                <Activity className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white">Luminal AI</h3>
                                <p className="text-[10px] text-white/40 uppercase tracking-wider">Secure Channel</p>
                            </div>
                        </div>
                        <button onClick={() => setView('home')} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors md:hidden">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Chat Content - MİMARİ OLARAK KUSURSUZ FLEX KISMI */}
                    <div className="flex-1 w-full relative flex flex-col min-h-0 bg-transparent">
                        <WidgetThemeProvider themeName="luminavoid">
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

                {/* --- 5. SPATIAL DOCK (Navigation) --- */}
                <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-50 w-[90vw] md:w-auto">
                    <div className="glass-pill p-2 rounded-full flex items-center justify-between md:justify-center gap-2 mx-auto">

                        {/* Links Group */}
                        <div className="flex items-center gap-1 pl-2">
                            {profile.links.slice(0, 4).map((link, i) => (
                                <a
                                    key={i}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-all duration-300 relative group"
                                >
                                    {getLinkIcon(link.title)}
                                    <span className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 glass-pill rounded-full text-[10px] font-bold tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                        {link.title}
                                    </span>
                                </a>
                            ))}
                        </div>

                        <div className="w-[1px] h-8 bg-white/10 mx-1 md:mx-3" />

                        {/* Controls Group */}
                        <div className="flex items-center gap-1 pr-2">
                            {/* Bio Toggle */}
                            <button
                                onClick={() => setView(view === 'bio' ? 'home' : 'bio')}
                                className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full transition-all duration-300 
                                ${view === 'bio' ? 'bg-white text-black' : 'hover:bg-white/10 text-white/50 hover:text-white'}`}
                            >
                                <Fingerprint className="w-5 h-5" />
                            </button>

                            {/* Chat Toggle */}
                            <button
                                onClick={() => setView(view === 'chat' ? 'home' : 'chat')}
                                className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full transition-all duration-300 relative
                                ${view === 'chat' ? 'bg-o-violet-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]' : 'hover:bg-white/10 text-white/50 hover:text-white'}`}
                            >
                                {view === 'chat' ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                                {view !== 'chat' && (
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-o-violet-500 rounded-full animate-pulse border border-black" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="absolute bottom-6 md:bottom-10 left-6 z-40 opacity-50 hover:opacity-100 transition-opacity mix-blend-screen" />
            </div>
        </SessionProvider>
    );
}
