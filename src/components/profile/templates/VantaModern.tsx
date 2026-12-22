"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { motion } from "framer-motion";
import {
    MessageSquare, X, ExternalLink, ArrowRight,
    Zap, Globe, ChevronRight, Share2, Mail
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

export function VantaModern({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            {/* ── GLOBAL STYLES ────────────────────────────────── */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
                body { font-family: 'Inter', sans-serif; }
                ::selection { background: #ffffff; color: #000000; }

                /* ─────────────────────────────────────────────
                   CHAT PANEL — layout fix
                   mesaj scroll, input altta sabit
                ───────────────────────────────────────────── */
                .vanta-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .vanta-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .vanta-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .vanta-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .vanta-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black overflow-x-hidden font-sans antialiased">

                {/* VANTA BG */}
                <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                    <div className="absolute inset-0 bg-[#050505]" />
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.4 }}
                        transition={{ duration: 2 }}
                        className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_50%,#1a1a1a_0%,transparent_50%)]"
                    />
                    <div className="absolute h-full w-full bg-[url('/noise.svg')] opacity-[0.05] contrast-150" />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-24">

                    {/* HERO */}
                    <header className="mb-24 space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: "circOut" }}
                            className="flex flex-col md:flex-row items-center md:items-end gap-8 mb-12"
                        >
                            <div className="relative group">
                                <div className="absolute -inset-4 bg-white/5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500 blur-xl" />
                                <Avatar className="w-32 h-32 md:w-48 md:h-48 border border-white/10 p-1 relative z-10 transition-transform duration-700 group-hover:scale-[1.02]">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full grayscale hover:grayscale-0 transition-all duration-700" />
                                    <AvatarFallback className="bg-o-zinc-900 text-3xl font-black">
                                        {profile.name ? profile.name.slice(0, 2).toUpperCase() : "??"}
                                    </AvatarFallback>
                                </Avatar>
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-4">
                                <motion.h1
                                    className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.2, duration: 1 }}
                                >
                                    {profile.name}
                                </motion.h1>
                                <p className="text-xl md:text-2xl font-light text-o-zinc-400 tracking-wide uppercase italic">
                                    {profile.headline}
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="flex flex-wrap gap-4 justify-center md:justify-start"
                        >
                            <Button
                                onClick={() => setShowBooking(true)}
                                className="bg-white text-black hover:bg-o-zinc-200 rounded-none px-10 h-14 font-black text-sm uppercase tracking-widest transition-all flex items-center gap-2 group"
                            >
                                Get Access
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                            <Button
                                onClick={() => setIsChatOpen(true)}
                                variant="outline"
                                className="border-white/20 bg-transparent hover:bg-white hover:text-black rounded-none h-14 px-10 font-bold text-sm uppercase tracking-widest transition-all"
                            >
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Chat AI
                            </Button>
                        </motion.div>
                    </header>

                    {/* BIO */}
                    <section className="mb-24 grid md:grid-cols-2 gap-12 items-start">
                        <div className="space-y-6">
                            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-o-zinc-500">Overview / 01</h2>
                            <p className="text-2xl md:text-3xl font-medium leading-tight text-o-zinc-200">
                                {profile.bio}
                            </p>
                        </div>
                        <div className="space-y-6">
                            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-o-zinc-500">Stack / 02</h2>
                            <div className="flex flex-wrap gap-x-6 gap-y-3">
                                {profile.skills?.map((skill, i) => (
                                    <span key={i} className="text-lg font-bold hover:text-o-zinc-500 cursor-default transition-colors">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* LINKS BENTO */}
                    {profile.links && profile.links.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[1px] mb-24 bg-white/10 border border-white/10 p-[1px]">
                            {profile.links.map((link, i) => (
                                <a
                                    key={i}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative p-8 bg-black hover:bg-o-zinc-900/50 transition-all duration-500 flex flex-col justify-between min-h-[160px]"
                                >
                                    <div className="flex justify-between items-start">
                                        <Globe className="w-5 h-5 text-o-zinc-600 group-hover:text-white transition-colors" />
                                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <div>
                                        <div className="text-o-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2 group-hover:text-white/50 transition-colors">
                                            Link {String(i + 1).padStart(2, '0')}
                                        </div>
                                        <span className="text-xl font-black uppercase tracking-tight group-hover:translate-x-2 transition-transform inline-block">
                                            {link.title}
                                        </span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}

                    {/* WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <div className="space-y-12 mb-24">
                            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-o-zinc-500">Showcase / 03</h2>
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                layout="grid"
                                themeName="vantamodern"
                            />
                        </div>
                    )}

                    {/* FOOTER */}
                    <footer className="py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-4">
                            <h3 className="text-2xl font-black tracking-tighter uppercase leading-none">
                                {profile.name}
                            </h3>
                            <div className="h-4 w-[1px] bg-o-zinc-800" />
                            <p className="text-xs font-bold text-o-zinc-500 tracking-widest uppercase">
                                © {new Date().getFullYear()}
                            </p>
                        </div>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => navigator.share?.({ title: profile.name, url: window.location.href }).catch(() => {})}
                                className="text-o-zinc-500 hover:text-white transition-colors"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                            <div className="h-4 w-[1px] bg-o-zinc-800" />
                            <Branding />
                        </div>
                    </footer>
                </div>

                {/* CHAT FAB */}
                <div className="fixed bottom-8 right-8 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="flex items-center gap-3 bg-white text-black px-6 py-4 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
                    >
                        {isChatOpen
                            ? <X className="w-4 h-4" />
                            : <>
                                AI Terminal
                                <div className="w-2 h-2 bg-black rounded-full animate-pulse" />
                            </>
                        }
                    </button>
                </div>

                {/* ═══════════════════════════════════════════════
                    CHAT PANEL
                    Mobil  : full screen (inset-0)
                    Desktop: bottom-24, right-8, 450×650px
                    Yapı   : header (flex-shrink-0) + body (flex-1)
                ═══════════════════════════════════════════════ */}
                {isChatOpen && (
                    <div className="fixed z-40 flex flex-col overflow-hidden
                        inset-0
                        md:inset-auto md:bottom-24 md:right-8 md:w-[450px] md:h-[650px]
                        bg-black border border-white/10
                        shadow-[0_0_80px_rgba(0,0,0,0.8)]
                    ">
                        {/* Header — flex-shrink-0 */}
                        <div className="flex-shrink-0 px-6 py-5 border-b border-white/5 bg-o-zinc-950 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-50" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                                </div>
                                <span className="text-xs font-black uppercase tracking-[0.2em]">Neural Direct Link</span>
                            </div>
                            <button
                                onClick={() => setIsChatOpen(false)}
                                className="w-8 h-8 flex items-center justify-center text-o-zinc-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Chat Body — flex-1 min-h-0 */}
                        <div className="flex-1 min-h-0 vanta-chat-body">
                            <WidgetThemeProvider themeName="vantamodern">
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
