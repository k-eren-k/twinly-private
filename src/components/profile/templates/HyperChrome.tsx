"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { motion } from "framer-motion";
import {
    MessageSquare, X, ExternalLink, ArrowUpRight,
    Zap, Globe, Cpu, Shield, Box, Share2
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function HyperChrome({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const accentColor = "#00f3ff"; // Neon Cyan

    return (
        <SessionProvider>
            <div className="min-h-screen bg-[#0c0c0e] text-o-zinc-100 selection:bg-cyan-500/30 overflow-x-hidden font-sans antialiased">
                {/* --- METALLIC BG --- */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-br from-o-zinc-900 via-black to-o-zinc-900 opacity-80" />
                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.02)_50%,transparent_75%)] bg-[length:200%_200%] animate-[shimmer_10s_linear_infinite]" />
                    <div className="absolute h-full w-full bg-[url('/noise.svg')] opacity-[0.03] contrast-125" />

                    {/* Floating Orbs */}
                    <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px]" />
                    <div className="absolute bottom-1/4 left-1/4 w-[600px] h-[600px] bg-o-purple-500/5 rounded-full blur-[150px]" />
                </div>

                <div className="relative z-10 max-w-6xl mx-auto px-6 py-12 md:py-20">

                    {/* --- CHROME HEADER --- */}
                    <div className="relative mb-20">
                        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-o-purple-500/20 rounded-[3rem] blur-2xl opacity-50" />
                        <div className="relative bg-[#16161a]/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 overflow-hidden">
                            {/* Metallic Texture Overlay */}
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/brushed-alum.png')]" />

                            <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                                <div className="relative">
                                    <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
                                    <Avatar className="w-40 h-40 border-4 border-[#252529] shadow-2xl relative z-10">
                                        <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback className="bg-o-zinc-800 text-3xl font-black text-cyan-400">
                                            {profile.name.slice(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-2 -right-2 bg-cyan-500 p-2 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.5)]">
                                        <Cpu className="w-6 h-6 text-black" />
                                    </div>
                                </div>

                                <div className="flex-1 text-center md:text-left space-y-6">
                                    <div className="space-y-2">
                                        <h1 className="text-5xl md:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-o-zinc-200 to-o-zinc-500 drop-shadow-sm">
                                            {profile.name}
                                        </h1>
                                        <div className="flex items-center justify-center md:justify-start gap-3">
                                            <Badge className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                                                Certified Pro
                                            </Badge>
                                            <div className="h-1 w-1 rounded-full bg-o-zinc-700" />
                                            <span className="text-o-zinc-400 font-medium text-sm tracking-wide uppercase">
                                                {profile.headline}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="max-w-2xl text-o-zinc-400 leading-relaxed text-lg">
                                        {profile.bio}
                                    </p>

                                    <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-4">
                                        <Button
                                            onClick={() => setShowBooking(true)}
                                            className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold h-14 px-8 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all active:scale-95"
                                        >
                                            <Zap className="w-5 h-5 mr-2" />
                                            Launch Protocol
                                        </Button>
                                        <Button
                                            onClick={() => setIsChatOpen(true)}
                                            variant="outline"
                                            className="border-white/10 bg-white/5 hover:bg-white/10 text-white h-14 px-8 rounded-2xl backdrop-blur-xl transition-all"
                                        >
                                            <MessageSquare className="w-5 h-5 mr-2" />
                                            AI Node
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- SYSTEM GRID --- */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-20">
                        {/* Skills / Tech Stack */}
                        <div className="md:col-span-8 bg-[#16161a]/60 border border-white/5 rounded-[2rem] p-8 backdrop-blur-xl">
                            <div className="flex items-center gap-3 mb-8">
                                <Box className="w-5 h-5 text-cyan-400" />
                                <h2 className="text-sm font-black uppercase tracking-[0.2em] text-o-zinc-500">Technology / Stack</h2>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {profile.skills.map((skill, i) => (
                                    <div key={i} className="px-5 py-3 bg-o-zinc-900 border border-white/5 rounded-xl text-sm font-bold text-o-zinc-300 hover:border-cyan-500/30 hover:text-cyan-400 transition-all cursor-default group">
                                        <span className="opacity-40 mr-2 group-hover:opacity-100 transition-opacity">{String(i + 1).padStart(2, '0')}</span>
                                        {skill}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Status Card */}
                        <div className="md:col-span-4 bg-[#16161a]/60 border border-white/5 rounded-[2rem] p-8 backdrop-blur-xl flex flex-col justify-between">
                            <div className="flex items-center gap-3 mb-6">
                                <Shield className="w-5 h-5 text-o-purple-400" />
                                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-o-zinc-500">Security / Status</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs text-o-zinc-500 uppercase font-black">Link Integrity</span>
                                    <span className="text-cyan-400 font-bold">100%</span>
                                </div>
                                <div className="h-1.5 w-full bg-o-zinc-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: '100%' }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="h-full bg-cyan-500"
                                    />
                                </div>
                                <p className="text-xs text-o-zinc-500 leading-relaxed">
                                    All neural pathways are encrypted and validated for real-time interaction.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* --- LINKS CLUSTER --- */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-20">
                        {profile.links.map((link, i) => (
                            <motion.a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ y: -5, scale: 1.02 }}
                                className="group relative p-6 rounded-2xl bg-[#1c1c21] border border-white/5 hover:border-cyan-500/30 transition-all overflow-hidden flex items-center gap-5 shadow-lg hover:shadow-cyan-500/10"
                            >
                                <div className="w-12 h-12 rounded-xl bg-o-zinc-800 flex items-center justify-center text-o-zinc-500 group-hover:bg-cyan-500/10 group-hover:text-cyan-400 transition-all">
                                    <Globe className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <span className="block text-sm font-bold text-o-zinc-200 group-hover:text-white transition-colors">
                                        {link.title}
                                    </span>
                                    <span className="text-[10px] text-o-zinc-500 font-black uppercase tracking-wider">Protocol Link</span>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-o-zinc-700 group-hover:text-cyan-400 transition-colors" />
                            </motion.a>
                        ))}
                    </div>

                    {/* --- MODULE SHOWCASE --- */}
                    <div className="space-y-10 mb-20">
                        <div className="flex items-center gap-4">
                            <h2 className="text-xl font-black uppercase tracking-widest text-white">System Modules</h2>
                            <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-500/50 to-transparent" />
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
                                    themeName="hyperchrome"
                                />
                            )}
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <footer className="py-12 border-t border-white/5 flex flex-col items-center gap-6">
                        <Branding />
                        <div className="flex items-center gap-4 text-o-zinc-600 text-[10px] font-black uppercase tracking-[0.2em]">
                            <span>ID: {profile.username.toUpperCase()}</span>
                            <div className="h-1 w-1 rounded-full bg-o-zinc-800" />
                            <span>v2.0.4-LTS</span>
                            <div className="h-1 w-1 rounded-full bg-o-zinc-800" />
                            <span>© {new Date().getFullYear()}</span>
                        </div>
                    </footer>

                </div>

                {/* --- CHAT NODE --- */}
                <div className="fixed bottom-10 right-10 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="w-16 h-16 rounded-2xl bg-o-zinc-800 border border-white/10 flex items-center justify-center text-cyan-400 shadow-2xl hover:scale-110 active:scale-90 transition-all hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                    >
                        {isChatOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
                    </button>
                    <div className="absolute -inset-2 bg-cyan-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {isChatOpen && (
                    <div className="fixed bottom-32 right-10 w-[90vw] md:w-[420px] h-[650px] bg-[#0c0c0e] border border-cyan-500/20 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] z-40 overflow-hidden flex flex-col">
                        <div className="p-6 bg-cyan-500/5 border-b border-white/5 flex items-center gap-4">
                            <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(6,182,212,1)]" />
                            <span className="text-xs font-black uppercase tracking-widest text-white">Hyper Link AI</span>
                        </div>
                        <div className="flex-1">
                            <WidgetThemeProvider themeName="hyperchrome">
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
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <style jsx global>{`
                    @keyframes shimmer {
                        0% { background-position: -200% 0; }
                        100% { background-position: 200% 0; }
                    }
                `}</style>
            </div>
        </SessionProvider>
    );
}
