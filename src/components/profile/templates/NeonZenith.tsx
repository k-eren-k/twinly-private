"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { motion } from "framer-motion";
import {
    MessageSquare, X, ExternalLink, Zap,
    Globe, Terminal, Cpu, Radio, Activity
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function NeonZenith({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const neonPrimary = "#ff00ff"; // Magenta
    const neonSecondary = "#00ffff"; // Cyan

    return (
        <SessionProvider>
            <div className="min-h-screen bg-[#050505] text-white selection:bg-magenta-500/30 overflow-x-hidden font-mono antialiased">
                {/* --- CYBER BG --- */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[#050505]" />
                    {/* Scanline Effect */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

                    {/* Vignette */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.4)_100%)]" />

                    {/* Moving Grid */}
                    <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] bg-[grid_20px_20px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"
                        style={{ backgroundImage: 'linear-gradient(to right, #444 1px, transparent 1px), linear-gradient(to bottom, #444 1px, transparent 1px)' }} />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-24">

                    {/* --- ZENITH HEADER --- */}
                    <header className="mb-24 flex flex-col md:flex-row items-center gap-12 relative">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="relative group"
                        >
                            {/* Pulsating Neon Border */}
                            <motion.div
                                animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute -inset-1 bg-gradient-to-r from-magenta-500 to-cyan-500 rounded-full blur-md"
                                style={{ background: `linear-gradient(45deg, ${neonPrimary}, ${neonSecondary})` }}
                            />
                            <Avatar className="w-40 h-40 md:w-56 md:h-56 border-2 border-black relative z-10 p-1 bg-black">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full" />
                                <AvatarFallback className="bg-o-zinc-900 text-3xl font-black text-magenta-500">
                                    {profile.name.slice(0, 2).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-2 -right-2 bg-black border border-magenta-500/50 p-2 rounded-lg z-20 shadow-[0_0_15px_rgba(255,0,255,0.3)]">
                                <Activity className="w-5 h-5 text-magenta-500 animate-pulse" />
                            </div>
                        </motion.div>

                        <div className="flex-1 text-center md:text-left space-y-6">
                            <div className="space-y-2">
                                <div className="flex items-center justify-center md:justify-start gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400 mb-2">
                                    <Terminal className="w-3 h-3" />
                                    System.Link // Zenith_v1
                                </div>
                                <h1 className="text-5xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
                                    {profile.name}
                                </h1>
                            </div>

                            <p className="text-lg md:text-xl text-o-zinc-400 font-medium tracking-widest uppercase">
                                {profile.headline}
                            </p>

                            <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-6">
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    className="relative overflow-hidden group bg-transparent border border-magenta-500 text-magenta-500 font-black h-14 px-10 rounded-none uppercase tracking-[0.2em] text-xs hover:text-black transition-all"
                                >
                                    <div className="absolute inset-0 bg-magenta-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                    <span className="relative z-10 flex items-center gap-2">
                                        <Radio className="w-4 h-4 animate-ping" />
                                        Initialize
                                    </span>
                                </Button>
                                <Button
                                    onClick={() => setIsChatOpen(true)}
                                    variant="outline"
                                    className="border-cyan-500 text-cyan-500 bg-transparent hover:bg-cyan-500 hover:text-black rounded-none h-14 px-10 font-black uppercase tracking-[0.2em] text-xs transition-all"
                                >
                                    Query AI
                                </Button>
                            </div>
                        </div>
                    </header>

                    {/* --- SPECS SECTION --- */}
                    <div className="grid md:grid-cols-3 gap-1 mb-24 bg-white/5 border border-white/5 p-[1px]">
                        <div className="bg-[#0a0a0a] p-10 space-y-6 border border-white/5 transition-colors hover:bg-o-zinc-900/50">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-o-zinc-600">Bio / Params</h2>
                            <p className="text-sm leading-relaxed text-o-zinc-300">
                                {profile.bio}
                            </p>
                        </div>
                        <div className="bg-[#0a0a0a] p-10 space-y-6 border border-white/5 transition-colors hover:bg-o-zinc-900/50">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-o-zinc-600">Skills / Modules</h2>
                            <div className="flex flex-col gap-3">
                                {profile.skills.map((skill, i) => (
                                    <div key={i} className="flex items-center gap-3 group">
                                        <div className="w-1.5 h-1.5 bg-magenta-500 rounded-full group-hover:scale-150 transition-transform" />
                                        <span className="text-xs font-bold text-o-zinc-400 group-hover:text-white transition-colors">{skill}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-[#0a0a0a] p-10 space-y-6 border border-white/5 transition-colors hover:bg-o-zinc-900/50">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-o-zinc-600">Hardware / Data</h2>
                            <div className="space-y-4 pt-2">
                                <div className="flex justify-between text-[10px] font-black text-cyan-400">
                                    <span>Signal</span>
                                    <span>Optimum</span>
                                </div>
                                <div className="h-1 bg-o-zinc-900 relative">
                                    <div className="absolute inset-0 bg-cyan-500/20 animate-pulse" />
                                    <div className="h-full bg-cyan-500 w-[88%]" />
                                </div>
                                <p className="text-[9px] text-o-zinc-600 leading-relaxed uppercase">Neural synchrony at 88% capacity. Connection status: Stable.</p>
                            </div>
                        </div>
                    </div>

                    {/* --- CLUSTER LINKS --- */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-24">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative p-8 bg-[#0a0a0a] border border-white/5 hover:border-magenta-500/50 transition-all duration-500 overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                    <Cpu className="w-16 h-16" />
                                </div>
                                <div className="relative z-10 flex flex-col items-center text-center gap-6">
                                    <div className="w-14 h-14 rounded-full border border-o-zinc-800 flex items-center justify-center text-o-zinc-700 group-hover:border-cyan-500 group-hover:text-cyan-500 transition-all">
                                        <Globe className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <span className="block text-sm font-black uppercase tracking-widest text-o-zinc-300 group-hover:text-white transition-colors">
                                            {link.title}
                                        </span>
                                        <div className="text-[8px] font-black text-o-zinc-700 uppercase tracking-[0.3em]">Access Point {i + 1}</div>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* --- MAIN MODULE --- */}
                    <div className="space-y-12 mb-24">
                        <div className="flex items-center gap-6">
                            <div className="h-[2px] w-12 bg-magenta-500" />
                            <h2 className="text-xs font-black uppercase tracking-[0.5em] text-o-zinc-500 italic">Central Processing Unit</h2>
                        </div>
                        <div className="min-h-[400px]">
                            {profile.parsedWidgetSettings && (
                                <WidgetRenderer
                                    settings={{
                                        ...profile.parsedWidgetSettings,
                                    }}
                                    products={profile.products || []}
                                    username={profile.username}
                                    layout="grid"
                                    themeName="neonzenith"
                                />
                            )}
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <footer className="py-20 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-12">
                        <div className="flex flex-col items-center md:items-start gap-4">
                            <h3 className="text-xl font-black tracking-tighter uppercase italic leading-none flex items-center gap-2">
                                <span className="text-magenta-500">_</span>{profile.name}
                            </h3>
                            <p className="text-[9px] font-black text-o-zinc-700 tracking-[0.4em] uppercase">Zenith Protocol — {new Date().getFullYear()}</p>
                        </div>
                        <Branding />
                        <div className="flex items-center gap-6 opacity-30 grayscale hover:grayscale-0 transition-all">
                            <Terminal className="w-5 h-5 text-cyan-400" />
                            <div className="w-[1px] h-6 bg-white" />
                            <Cpu className="w-5 h-5 text-magenta-400" />
                        </div>
                    </footer>

                </div>

                {/* --- CHAT MODULE --- */}
                <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="bg-black border border-white/10 px-8 py-4 rounded-none flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.5em] hover:bg-magenta-500/10 hover:border-magenta-500 transition-all shadow-2xl"
                    >
                        {isChatOpen ? <X className="w-4 h-4 text-magenta-500" /> : <Terminal className="w-4 h-4 text-cyan-500" />}
                        {isChatOpen ? "Disconnect" : "Neural Connect"}
                    </button>
                </div>

                {isChatOpen && (
                    <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
                        <div className="w-full max-w-2xl h-[70vh] bg-black border border-white/10 relative overflow-hidden flex flex-col">
                            {/* Scanning Border */}
                            <motion.div
                                animate={{ top: ['-100%', '200%'] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                className="absolute left-0 right-0 h-40 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent pointer-events-none"
                            />

                            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-o-zinc-950">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 bg-magenta-500 rounded-full animate-ping" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Zenith_Neural_Bot_v9.0</span>
                                </div>
                                <button onClick={() => setIsChatOpen(false)} className="text-o-zinc-500 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-hidden relative z-10 p-4">
                                <WidgetThemeProvider themeName="neonzenith">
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

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <style jsx global>{`
                    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;800&display=swap');
                    
                    body {
                        font-family: 'JetBrains Mono', monospace;
                    }
                    
                    ::selection {
                        background: #ff00ff;
                        color: #000;
                    }
                `}</style>
            </div>
        </SessionProvider>
    );
}
