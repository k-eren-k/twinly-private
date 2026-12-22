"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Smartphone, Globe, Mail,
    Link as LinkIcon, Box, Activity, Cpu, Disc
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function NeonFlux({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden selection:bg-pink-500/30 selection:text-pink-100">

                {/* NEON GRID BG */}
                <div className="fixed inset-0 z-0 pointer-events-none perspective-[1000px]">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [transform:rotateX(60deg)_translateY(-100px)_scale(2)] opacity-30 animate-grid-flow" />
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black via-transparent to-transparent" />
                </div>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    @keyframes grid-flow {
                        0% { transform: rotateX(60deg) translateY(-100px) scale(2); }
                        100% { transform: rotateX(60deg) translateY(0px) scale(2); }
                    }
                    .neon-text {
                        text-shadow: 0 0 10px rgba(255, 0, 255, 0.7), 0 0 20px rgba(255, 0, 255, 0.5);
                    }
                    .neon-border {
                        box-shadow: 0 0 10px rgba(0, 255, 255, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.2);
                    }
                    .glitch-hover:hover {
                        animation: glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite;
                    }
                    @keyframes glitch {
                        0% { transform: translate(0) }
                        20% { transform: translate(-2px, 2px) }
                        40% { transform: translate(-2px, -2px) }
                        60% { transform: translate(2px, 2px) }
                        80% { transform: translate(2px, -2px) }
                        100% { transform: translate(0) }
                    }

                    /* ───────────────────────────────────────────
                       CHAT PANEL — layout fix
                       mesaj alanı scroll, input altta sabit
                    ─────────────────────────────────────────── */
                    .neonflux-chat-body {
                        display: flex;
                        flex-direction: column;
                        height: 100%;
                        min-height: 0;
                    }
                    .neonflux-chat-body > div {
                        display: flex !important;
                        flex-direction: column !important;
                        height: 100% !important;
                        min-height: 0 !important;
                    }
                    .neonflux-chat-body > div > div:first-child {
                        flex: 1 1 0% !important;
                        min-height: 0 !important;
                        overflow-y: auto !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    .neonflux-chat-body > div > div:first-child::-webkit-scrollbar {
                        display: none !important;
                    }
                    .neonflux-chat-body > div > div:last-child {
                        flex-shrink: 0 !important;
                        position: relative !important;
                    }
                `}} />

                <div className="relative z-10 max-w-2xl mx-auto px-6 py-16">

                    {/* HEADER */}
                    <header className="text-center mb-16 relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-pink-500/10 blur-[80px] rounded-full" />

                        <div className="relative inline-block mb-8">
                            <div className="absolute inset-0 rounded-full border-2 border-cyan-500 animate-spin-slow opacity-50" style={{ animationDuration: '10s' }} />
                            <div className="absolute inset-[-4px] rounded-full border border-pink-500 animate-spin-reverse-slow opacity-50" style={{ animationDuration: '15s' }} />
                            <Avatar className="w-40 h-40 border-4 border-black bg-black relative z-10">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="bg-black text-cyan-400 text-3xl font-bold border border-cyan-500/50">
                                    {profile.name.slice(0, 2)}
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 neon-text">
                            {profile.name}
                        </h1>
                        <p className="text-xl text-cyan-100/80 uppercase tracking-widest font-light mb-6">
                            {profile.headline}
                        </p>

                        <div className="flex justify-center gap-3 flex-wrap">
                            {profile.skills.map((skill, i) => (
                                <span key={i} className="px-3 py-1 border border-pink-500/30 bg-pink-500/5 text-pink-300 rounded text-xs uppercase tracking-wider backdrop-blur-md">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </header>

                    {/* ACTION BTNS */}
                    <div className="grid grid-cols-2 gap-4 mb-16">
                        <Button
                            onClick={() => setShowBooking(true)}
                            className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold uppercase tracking-widest h-14 rounded-none skew-x-[-10deg] hover:skew-x-[0deg] transition-all"
                        >
                            <span className="skew-x-[10deg] hover:skew-x-[0deg]">Initialize</span>
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setIsChatOpen(true)}
                            className="border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-black font-bold uppercase tracking-widest h-14 rounded-none skew-x-[-10deg] hover:skew-x-[0deg] transition-all"
                        >
                            <span className="skew-x-[10deg] hover:skew-x-[0deg]">Connect</span>
                        </Button>
                    </div>

                    {/* LINKS */}
                    <div className="space-y-4 mb-16">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                className="block p-4 bg-black border border-cyan-500/30 hover:border-cyan-400 text-center relative overflow-hidden group transition-all"
                            >
                                <div className="absolute inset-0 bg-cyan-500/10 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
                                <div className="relative z-10 flex items-center justify-center gap-3">
                                    <LinkIcon className="w-4 h-4 text-pink-400 group-hover:animate-pulse" />
                                    <span className="text-cyan-100 font-bold uppercase tracking-wide group-hover:text-white group-hover:tracking-widest transition-all">
                                        {link.title}
                                    </span>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* CYBER DECK (Widgets) */}
                    {profile.parsedWidgetSettings && (
                        <section className="mb-16 border border-pink-500/20 p-6 bg-black/50 backdrop-blur-sm relative">
                            <div className="absolute -top-3 left-4 bg-black px-2 text-pink-500 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
                                <Cpu className="w-4 h-4" />
                                System_Modules
                            </div>
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                themeName="neonflux"
                            />
                        </section>
                    )}

                    <footer className="text-center py-8 border-t border-white/5">
                        <div className="mb-6">
                            <Branding className="justify-center opacity-50 hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-o-zinc-600 text-xs font-mono">
                            SYSTEM ONLINE // {new Date().getFullYear()}
                        </p>
                    </footer>
                </div>

                {/* CHAT FAB */}
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-14 h-14 border-2 flex items-center justify-center transition-all glitch-hover ${
                            isChatOpen
                                ? 'bg-cyan-500 border-cyan-500 text-black rotate-90'
                                : 'bg-black border-cyan-500 text-cyan-400 shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:bg-cyan-500 hover:text-black'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT PANEL
                    Mobil  : bottom-0, full width, h-[78vh]
                    Desktop: bottom-24, right-6, 400×600px
                    Yapı   : header (sabit) + chat body (esnek)
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <div className="fixed z-40 flex flex-col overflow-hidden
                        bottom-0 left-0 right-0 h-[78vh]
                        md:bottom-24 md:right-6 md:left-auto md:w-[400px] md:h-[600px]
                        bg-black border border-cyan-500/50
                        shadow-[0_0_50px_rgba(0,255,255,0.1),0_0_100px_rgba(0,0,0,0.8)]
                    ">
                        {/* Header — flex-shrink-0 */}
                        <div className="flex-shrink-0 bg-cyan-900/20 px-4 py-3 border-b border-cyan-500/30 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full bg-cyan-400 opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                                </div>
                                <span className="text-cyan-400 font-mono text-xs uppercase tracking-widest">
                                    AI_UPLINK_ESTABLISHED
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Activity className="w-4 h-4 text-cyan-400" />
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-7 h-7 border border-cyan-500/40 flex items-center justify-center text-cyan-500/60 hover:text-cyan-400 hover:border-cyan-400 transition-all"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Chat Body — flex-1 min-h-0 */}
                        <div className="flex-1 min-h-0 neonflux-chat-body">
                            <WidgetThemeProvider themeName="neonflux">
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
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />
            </div>
        </SessionProvider>
    );
}
