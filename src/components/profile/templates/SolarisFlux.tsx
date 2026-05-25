"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import {
    MessageSquare, X, ExternalLink,
    ArrowUpRight, Flame, Orbit, ChevronDown
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "@/lib/widget-types";

export function SolarisFlux({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
    const [mounted, setMounted] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({ target: containerRef });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

    const heroOpacity = useTransform(smoothScroll, [0, 0.25], [1, 0]);
    const heroY = useTransform(smoothScroll, [0, 0.25], [0, -80]);
    const coronaScale = useTransform(smoothScroll, [0, 0.3], [1, 1.6]);
    const coronaOpacity = useTransform(smoothScroll, [0, 0.3], [0.6, 0]);

    useEffect(() => { setMounted(true); }, []);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        setCursorPos({ x: e.clientX, y: e.clientY });
    }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@200;300;400;500;600;700&display=swap');

                :root {
                    --sol-bg:      #060100;
                    --sol-ember:   #ff4500;
                    --sol-flame:   #ff7c1f;
                    --sol-glow:    #ffb347;
                    --sol-corona:  #fff0d0;
                    --sol-mid:     #1a0800;
                    --sol-text:    #ffe8cc;
                    --sol-muted:   rgba(255,200,120,0.4);
                }

                .sol-display { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.04em; }
                .sol-body    { font-family: 'Outfit', sans-serif; }

                /* Radial corona from cursor */
                .sol-cursor-glow {
                    position: fixed;
                    pointer-events: none;
                    width: 600px;
                    height: 600px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(255,100,20,0.07) 0%, transparent 70%);
                    transform: translate(-50%, -50%);
                    transition: left 0.6s ease, top 0.6s ease;
                    z-index: 1;
                    mix-blend-mode: screen;
                }

                /* Noise grain */
                .sol-grain::before {
                    content: '';
                    position: fixed;
                    inset: 0;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
                    opacity: 0.035;
                    pointer-events: none;
                    z-index: 999;
                    mix-blend-mode: overlay;
                }

                @keyframes corona-pulse {
                    0%, 100% { transform: scale(1); opacity: 0.5; }
                    50%       { transform: scale(1.08); opacity: 0.7; }
                }
                @keyframes orbit-slow {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
                @keyframes orbit-reverse {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(-360deg); }
                }
                @keyframes flare-drift {
                    0%   { transform: translate(0,0) scale(1); opacity: 0.4; }
                    33%  { transform: translate(30px,-20px) scale(1.1); opacity: 0.6; }
                    66%  { transform: translate(-20px,10px) scale(0.95); opacity: 0.35; }
                    100% { transform: translate(0,0) scale(1); opacity: 0.4; }
                }

                .sol-orbit-1 { animation: orbit-slow 25s linear infinite; }
                .sol-orbit-2 { animation: orbit-reverse 40s linear infinite; }
                .sol-flare-1 { animation: flare-drift 18s ease-in-out infinite; }
                .sol-flare-2 { animation: flare-drift 24s ease-in-out infinite 6s; }
                .sol-flare-3 { animation: flare-drift 30s ease-in-out infinite 12s; }
                .sol-corona-anim { animation: corona-pulse 8s ease-in-out infinite; }

                /* Skill card shimmer */
                .sol-skill-card {
                    position: relative;
                    overflow: hidden;
                    background: rgba(255,90,20,0.04);
                    border: 1px solid rgba(255,120,30,0.12);
                    transition: all 0.4s cubic-bezier(0.16,1,0.3,1);
                }
                .sol-skill-card::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(135deg, transparent 40%, rgba(255,130,40,0.08) 50%, transparent 60%);
                    transform: translateX(-100%);
                    transition: transform 0.6s ease;
                }
                .sol-skill-card:hover::before { transform: translateX(100%); }
                .sol-skill-card:hover {
                    background: rgba(255,90,20,0.09);
                    border-color: rgba(255,120,30,0.35);
                    transform: translateY(-3px);
                }

                /* Link card */
                .sol-link-card {
                    background: rgba(255,60,10,0.03);
                    border: 1px solid rgba(255,100,30,0.1);
                    transition: all 0.5s cubic-bezier(0.16,1,0.3,1);
                    position: relative;
                    overflow: hidden;
                }
                .sol-link-card::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(135deg, rgba(255,100,30,0.06) 0%, transparent 60%);
                    opacity: 0;
                    transition: opacity 0.4s;
                }
                .sol-link-card:hover::after { opacity: 1; }
                .sol-link-card:hover {
                    border-color: rgba(255,120,40,0.3);
                    transform: translateY(-4px) translateX(2px);
                    box-shadow: -8px 8px 40px rgba(255,80,20,0.1);
                }

                /* Section divider */
                .sol-divider {
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255,100,30,0.3), transparent);
                }

                /* Chat layout fix */
                .sol-chat-body { display:flex; flex-direction:column; height:100%; min-height:0; }
                .sol-chat-body > div { display:flex !important; flex-direction:column !important; height:100% !important; min-height:0 !important; }
                .sol-chat-body > div > div:first-child { flex:1 1 0% !important; min-height:0 !important; overflow-y:auto !important; scrollbar-width:none !important; }
                .sol-chat-body > div > div:first-child::-webkit-scrollbar { display:none; }
                .sol-chat-body > div > div:last-child { flex-shrink:0 !important; }

                /* Scroll indicator */
                @keyframes sol-bounce {
                    0%,100% { transform: translateY(0); }
                    50%     { transform: translateY(8px); }
                }
                .sol-bounce { animation: sol-bounce 2s ease-in-out infinite; }
            `}} />

            {/* Cursor glow */}
            {mounted && (
                <div className="sol-cursor-glow" style={{ left: cursorPos.x, top: cursorPos.y }} />
            )}

            <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                className="sol-body sol-grain min-h-screen bg-[var(--sol-bg)] text-[var(--sol-text)] selection:bg-orange-600/30 overflow-x-hidden"
            >
                {/* ── DEEP SPACE BG ─────────────────────────── */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    {/* Base dark */}
                    <div className="absolute inset-0 bg-[#060100]" />

                    {/* Deep corona behind everything */}
                    <motion.div
                        className="absolute top-[-30vh] left-1/2 -translate-x-1/2 w-[120vw] h-[120vw] rounded-full"
                        style={{
                            scale: coronaScale,
                            opacity: coronaOpacity,
                            background: 'radial-gradient(circle at 50% 30%, #3d1400 0%, #1a0600 30%, transparent 70%)',
                        }}
                    />

                    {/* Solar flares */}
                    <div className="sol-flare-1 absolute top-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-orange-900/20 blur-[100px]" />
                    <div className="sol-flare-2 absolute top-[10%] right-[10%] w-[400px] h-[400px] rounded-full bg-red-900/15 blur-[80px]" />
                    <div className="sol-flare-3 absolute top-[5%] left-[50%] w-[300px] h-[300px] rounded-full bg-amber-800/10 blur-[60px]" />

                    {/* Fine star-field dots */}
                    <div className="absolute inset-0 opacity-30"
                        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,200,100,0.8) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />
                </div>

                {/* ── HERO ──────────────────────────────────── */}
                <motion.section
                    ref={heroRef}
                    style={{ opacity: heroOpacity, y: heroY }}
                    className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pt-8 pb-32"
                >
                    {/* Sun orb */}
                    <div className="relative mb-16">
                        {/* Outer orbit ring 1 */}
                        <div className="sol-orbit-1 absolute -inset-20 rounded-full border border-dashed border-orange-800/20" />
                        {/* Outer orbit ring 2 */}
                        <div className="sol-orbit-2 absolute -inset-12 rounded-full border border-orange-700/15" />
                        {/* Corona glow */}
                        <div className="sol-corona-anim absolute -inset-6 rounded-full bg-gradient-to-r from-orange-700/30 to-red-700/20 blur-xl" />

                        {/* Avatar */}
                        <div className="relative z-10 p-[3px] rounded-full bg-gradient-to-b from-orange-400/40 to-red-700/20">
                            <Avatar className="w-40 h-40 md:w-52 md:h-52 border border-orange-900/40 bg-black/60">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full" />
                                <AvatarFallback className="bg-[#0f0400] text-orange-300 sol-display text-5xl rounded-full">
                                    {profile.name ? profile.name.slice(0, 2).toUpperCase() : "SF"}
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        {/* Orbiting dot */}
                        <div className="sol-orbit-1 absolute inset-0 rounded-full">
                            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-orange-400 shadow-[0_0_12px_4px_rgba(255,150,50,0.5)]" />
                        </div>
                    </div>

                    {/* Name */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                        className="text-center space-y-4"
                    >
                        <h1 className="sol-display text-[clamp(60px,14vw,160px)] leading-[0.88] text-transparent bg-clip-text"
                            style={{ backgroundImage: 'linear-gradient(180deg, #fff4e0 0%, #ffb347 40%, #ff4500 100%)' }}>
                            {profile.name}
                        </h1>

                        <p className="sol-body text-sm md:text-base tracking-[0.4em] uppercase text-orange-300/50 font-light">
                            {profile.headline}
                        </p>
                    </motion.div>

                    {/* CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="flex flex-wrap gap-4 justify-center mt-14"
                    >
                        <button
                            onClick={() => setShowBooking(true)}
                            className="group relative h-14 px-10 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 transition-transform duration-500 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <span className="relative z-10 flex items-center gap-3 sol-body text-xs font-semibold uppercase tracking-[0.3em] text-white">
                                <Flame className="w-4 h-4" />
                                Ignite Session
                            </span>
                        </button>

                        <button
                            onClick={() => setIsChatOpen(true)}
                            className="h-14 px-10 border border-orange-600/25 hover:border-orange-500/50 bg-orange-900/10 hover:bg-orange-900/20 transition-all sol-body text-xs font-medium uppercase tracking-[0.3em] text-orange-200/70 hover:text-orange-100"
                        >
                            Helios AI →
                        </button>
                    </motion.div>

                    {/* Scroll hint */}
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 sol-bounce opacity-30">
                        <ChevronDown className="w-5 h-5 text-orange-500" />
                    </div>
                </motion.section>

                {/* ── CONTENT ───────────────────────────────── */}
                <div className="relative z-10 max-w-5xl mx-auto px-6 pb-32 space-y-40">

                    {/* BIO */}
                    {profile.bio && (
                        <motion.section
                            initial={{ opacity: 0, y: 60 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="grid md:grid-cols-12 gap-10 items-start">
                                <div className="md:col-span-4 space-y-4">
                                    <div className="w-10 h-[2px] bg-gradient-to-r from-orange-600 to-red-600" />
                                    <p className="sol-body text-[10px] font-medium uppercase tracking-[0.5em] text-orange-600/60">
                                        Core Directive
                                    </p>
                                    <div className="sol-divider mt-6" />
                                </div>
                                <div className="md:col-span-8">
                                    <p className="sol-body text-2xl md:text-3xl font-light leading-relaxed text-orange-50/80">
                                        {profile.bio}
                                    </p>
                                </div>
                            </div>
                        </motion.section>
                    )}

                    {/* SKILLS */}
                    {profile.skills?.length > 0 && (
                        <motion.section
                            initial={{ opacity: 0, y: 60 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="flex items-center gap-6 mb-12">
                                <p className="sol-body text-[10px] font-medium uppercase tracking-[0.5em] text-orange-600/50 whitespace-nowrap">
                                    Competencies
                                </p>
                                <div className="sol-divider flex-1" />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {profile.skills.map((skill, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.04, duration: 0.6 }}
                                        className="sol-skill-card p-5"
                                    >
                                        <span className="block sol-body text-[9px] font-medium tracking-[0.4em] text-orange-700/60 mb-2 uppercase">
                                            {String(i + 1).padStart(2, '0')}
                                        </span>
                                        <span className="sol-body text-sm font-medium text-orange-100/80">{skill}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.section>
                    )}

                    {/* LINKS */}
                    {profile.links?.length > 0 && (
                        <motion.section
                            initial={{ opacity: 0, y: 60 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="flex items-center gap-6 mb-12">
                                <p className="sol-body text-[10px] font-medium uppercase tracking-[0.5em] text-orange-600/50 whitespace-nowrap">
                                    Orbital Nodes
                                </p>
                                <div className="sol-divider flex-1" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {profile.links.map((link, i) => (
                                    <motion.a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.08, duration: 0.7 }}
                                        className="sol-link-card group p-7"
                                    >
                                        <div className="flex items-end justify-between">
                                            <div className="space-y-3">
                                                <span className="sol-body text-[9px] font-medium tracking-[0.4em] uppercase text-orange-700/50">
                                                    {String(i + 1).padStart(2, '0')} / Link
                                                </span>
                                                <p className="sol-display text-2xl text-orange-100 group-hover:text-orange-300 transition-colors">
                                                    {link.title}
                                                </p>
                                            </div>
                                            <div className="w-10 h-10 border border-orange-700/30 group-hover:border-orange-500/60 flex items-center justify-center transition-all group-hover:bg-orange-600/10">
                                                <ArrowUpRight className="w-4 h-4 text-orange-600 group-hover:text-orange-300 transition-colors" />
                                            </div>
                                        </div>
                                    </motion.a>
                                ))}
                            </div>
                        </motion.section>
                    )}

                    {/* WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <motion.section
                            initial={{ opacity: 0, y: 60 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 1 }}
                        >
                            <div className="flex items-center gap-6 mb-12">
                                <p className="sol-body text-[10px] font-medium uppercase tracking-[0.5em] text-orange-600/50 whitespace-nowrap">
                                    Neural Canvas
                                </p>
                                <div className="sol-divider flex-1" />
                            </div>
                            <div className="border border-orange-900/20 bg-orange-900/5 p-6 md:p-10">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    layout="grid"
                                    themeName="solarisflux"
                                />
                            </div>
                        </motion.section>
                    )}

                    {/* FOOTER */}
                    <footer className="pt-20 sol-divider">
                        <div className="pt-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                            <div>
                                <p className="sol-display text-4xl text-orange-200/40">{profile.name}</p>
                                <p className="sol-body text-[9px] tracking-[0.5em] uppercase text-orange-800/60 mt-2">
                                    Solaris Flux · {new Date().getFullYear()}
                                </p>
                            </div>
                            <Branding className="opacity-30 hover:opacity-70 transition-opacity grayscale hover:grayscale-0 duration-500" />
                        </div>
                    </footer>
                </div>

                {/* ── CHAT FAB ──────────────────────────────── */}
                <div className="fixed bottom-8 right-8 z-50">
                    <motion.button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        className={`relative w-16 h-16 flex items-center justify-center overflow-hidden transition-all duration-300 ${isChatOpen
                            ? 'bg-orange-600 shadow-[0_0_40px_rgba(255,80,20,0.5)]'
                            : 'bg-[#0f0400] border border-orange-700/40 shadow-[0_0_20px_rgba(255,80,20,0.15)] hover:shadow-[0_0_35px_rgba(255,80,20,0.3)] hover:border-orange-600/60'
                            }`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-orange-600/20 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
                        <AnimatePresence mode="wait">
                            {isChatOpen ? (
                                <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <X className="w-6 h-6 text-white relative z-10" />
                                </motion.div>
                            ) : (
                                <motion.div key="msg" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <MessageSquare className="w-6 h-6 text-orange-300 relative z-10" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.button>
                </div>

                {/* ═══════════════════════════════════════════════
                    CHAT PANEL
                    Mobil  : bottom-0, full width, h-[85vh], rounded-t-none
                    Desktop: bottom-28, right-8, w-[440px], h-[640px]
                    Yapı   : header (flex-shrink-0) + body (flex-1 min-h-0)
                ═══════════════════════════════════════════════ */}
                <AnimatePresence>
                    {isChatOpen && (
                        <>
                            {/* Backdrop */}
                            <motion.div
                                key="backdrop"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                                onClick={() => setIsChatOpen(false)}
                            />

                            {/* Panel */}
                            <motion.div
                                key="panel"
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 40 }}
                                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                className="fixed z-50 flex flex-col overflow-hidden
                                    bottom-0 left-0 right-0 h-[85vh]
                                    md:bottom-28 md:right-8 md:left-auto md:w-[440px] md:h-[640px]
                                    bg-[#0a0200] border border-orange-800/30
                                    shadow-[0_0_80px_rgba(255,80,20,0.15)]
                                "
                            >
                                {/* Header — flex-shrink-0 */}
                                <div className="flex-shrink-0 px-6 py-5 border-b border-orange-900/30 flex items-center justify-between"
                                    style={{ background: 'linear-gradient(135deg, rgba(60,10,0,0.8), rgba(20,5,0,0.9))' }}>
                                    <div className="flex items-center gap-3">
                                        {/* Animated sun pulse */}
                                        <div className="relative flex h-3 w-3">
                                            <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-60" />
                                            <div className="relative inline-flex h-3 w-3 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(255,120,40,0.8)]" />
                                        </div>
                                        <div>
                                            <p className="sol-body text-xs font-semibold text-orange-100 tracking-wide">Helios AI</p>
                                            <p className="sol-body text-[9px] tracking-[0.3em] uppercase text-orange-700/70 mt-0.5">Neural Flare Active</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setIsChatOpen(false)}
                                        className="w-8 h-8 flex items-center justify-center border border-orange-900/40 hover:border-orange-600/40 text-orange-700 hover:text-orange-300 transition-all"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Chat body — flex-1 min-h-0 */}
                                <div className="flex-1 min-h-0 sol-chat-body">
                                    <WidgetThemeProvider themeName="solarisflux">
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
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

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
