"use client";

import React, { useState, useEffect, useRef, memo } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, ExternalLink, ArrowRight,
    Plus, Bookmark, PenTool, ArrowUpRight
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link { title: string; url: string; icon?: string; }
export interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

const ArchivalCanvas = memo(() => {
    const marginLineRef = useRef<HTMLDivElement>(null);
    const ambientShadowRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const y = window.scrollY;
                    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                    const scrollPercent = maxScroll > 0 ? (y / maxScroll) * 100 : 0;
                    if (marginLineRef.current) marginLineRef.current.style.height = `${scrollPercent}%`;
                    if (ambientShadowRef.current) {
                        const opacity = Math.max(0.02, 0.08 - (y * 0.0001));
                        ambientShadowRef.current.style.opacity = opacity.toString();
                    }
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 bg-[#fbfaf5]" />
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.045] mix-blend-color-burn" />
            <div ref={ambientShadowRef} className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-black to-transparent opacity-5" />
            <div className="hidden md:block absolute top-0 left-12 w-[1px] h-full bg-black/5">
                <div ref={marginLineRef} className="w-full bg-black/40 transition-none will-change-[height]" style={{ height: '0%' }} />
            </div>
            <div className="hidden md:block absolute top-0 right-12 w-[1px] h-full bg-black/5" />
        </div>
    );
});
ArchivalCanvas.displayName = "ArchivalCanvas";

export function EtherealMono({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => setIsMounted(true), []);
    if (!isMounted) return null;

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,200;0,300;0,400;0,500;1,200;1,300;1,400&family=JetBrains+Mono:wght@100;300;400&display=swap');

                .font-serif-eth { font-family: 'Crimson Pro', serif; }
                .font-mono-eth { font-family: 'JetBrains Mono', monospace; }

                @keyframes editorial-reveal {
                    0% { opacity: 0; transform: translateY(30px) rotate(-1deg); filter: blur(4px); }
                    100% { opacity: 1; transform: translateY(0) rotate(0deg); filter: blur(0px); }
                }
                @keyframes line-draw {
                    0% { transform: scaleX(0); }
                    100% { transform: scaleX(1); }
                }

                .stagger-1 { animation: editorial-reveal 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s forwards; opacity: 0; }
                .stagger-2 { animation: editorial-reveal 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s forwards; opacity: 0; }
                .stagger-3 { animation: editorial-reveal 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s forwards; opacity: 0; }
                .stagger-4 { animation: editorial-reveal 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s forwards; opacity: 0; }
                .line-reveal {
                    transform-origin: left;
                    animation: line-draw 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) 0.5s forwards;
                    transform: scaleX(0);
                }

                .archival-border { border: 0.5px solid rgba(0,0,0,0.15); }
                .archival-border-b { border-bottom: 0.5px solid rgba(0,0,0,0.15); }
                .archival-border-t { border-top: 0.5px solid rgba(0,0,0,0.15); }

                .hover-image-reveal {
                    filter: sepia(0.3) contrast(1.1) grayscale(0.5);
                    transition: all 1s cubic-bezier(0.19, 1, 0.22, 1);
                }
                .group:hover .hover-image-reveal {
                    filter: sepia(0) contrast(1) grayscale(0);
                    transform: scale(1.03);
                }

                /* ────────────────────────────────────────────
                   CHAT MODAL — layout fix
                   mesaj scroll, input altta sabit
                ──────────────────────────────────────────── */
                .ethereal-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .ethereal-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .ethereal-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .ethereal-chat-body > div > div:first-child::-webkit-scrollbar { display: none !important; }
                .ethereal-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }

                /* Alt chat tab — content üstünde boşluk bırak */
                .ethereal-page-content {
                    padding-bottom: 80px;
                }
            `}} />

            <div className="min-h-screen bg-transparent text-[#171717] selection:bg-[#171717] selection:text-[#fbfaf5] overflow-x-hidden font-serif-eth antialiased relative">
                <ArchivalCanvas />

                <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 md:py-24 ethereal-page-content">

                    {/* HEADER */}
                    <header className="mb-32">
                        <div className="flex flex-col items-start gap-12">

                            {/* Avatar */}
                            <div className="relative group cursor-crosshair stagger-1">
                                <div className="absolute -inset-6 archival-border rounded-full scale-105 transition-transform duration-1000 group-hover:scale-110 opacity-50" />
                                <div className="absolute -inset-2 border-[0.5px] border-black/5 rounded-full rotate-45 transition-transform duration-1000 group-hover:rotate-90" />
                                <Avatar className="w-32 h-32 md:w-44 md:h-44 archival-border shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] bg-[#fbfaf5] p-1.5 transition-transform duration-700">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full hover-image-reveal" />
                                    <AvatarFallback className="bg-o-zinc-100 text-[#171717] text-3xl font-mono-eth font-light tracking-widest uppercase">
                                        {profile.name ? profile.name.slice(0, 2).toUpperCase() : "??"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="absolute bottom-0 right-0 bg-[#fbfaf5] archival-border px-2 py-0.5 text-[8px] font-mono-eth tracking-[0.2em] text-black/40">
                                    FIG. 1
                                </div>
                            </div>

                            {/* Identity */}
                            <div className="space-y-8 w-full">
                                <div className="space-y-5">
                                    <div className="h-[1px] bg-black/30 line-reveal w-16" />
                                    <h1 className="text-5xl md:text-8xl font-light tracking-[-0.03em] leading-[0.9] italic text-[#171717] stagger-2">
                                        {profile.name}
                                    </h1>
                                    <p className="font-mono-eth text-xs md:text-sm font-light tracking-[0.25em] uppercase text-black/50 max-w-xl leading-relaxed stagger-3">
                                        {profile.headline}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap gap-6 pt-6 stagger-4">
                                    <Button
                                        onClick={() => setShowBooking(true)}
                                        className="bg-[#171717] text-[#fbfaf5] hover:bg-black rounded-none h-14 px-10 font-mono-eth font-light text-[10px] uppercase tracking-[0.3em] transition-all duration-500 shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                                    >
                                        Initiate Dialogue
                                    </Button>
                                    <button
                                        onClick={() => setIsChatOpen(true)}
                                        className="group flex items-center gap-4 text-[10px] font-mono-eth font-bold uppercase tracking-[0.3em] text-[#171717] hover:text-black/50 transition-colors"
                                    >
                                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
                                        Access Archive
                                    </button>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* BIO */}
                    <section className="mb-32 grid md:grid-cols-12 gap-12 md:gap-16 stagger-4">
                        <div className="md:col-span-4 space-y-6">
                            <h2 className="font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em] text-black/40 flex items-center gap-3">
                                <span className="w-3 h-[1px] bg-black/40" />
                                Document I
                            </h2>
                            <p className="font-serif-eth italic text-sm text-black/60 leading-relaxed pr-8">
                                Abstract.— An exploration of professional trajectory, curated through minimalist preservation. Certified authentic text.
                            </p>
                        </div>
                        <div className="md:col-span-8">
                            <p className="text-xl md:text-3xl font-light leading-[1.6] tracking-tight text-[#171717] text-justify hyphens-auto">
                                {profile.bio}
                            </p>
                        </div>
                    </section>

                    {/* LINKS */}
                    {profile.links && profile.links.length > 0 && (
                        <div className="mb-32 stagger-4">
                            <h2 className="font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em] text-black/40 mb-8 flex items-center gap-3">
                                <span className="w-3 h-[1px] bg-black/40" />
                                Reference Nodes
                            </h2>
                            <div className="archival-border-t">
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex items-center justify-between py-8 md:py-10 archival-border-b hover:bg-black/[0.02] transition-colors duration-500 px-4 -mx-4"
                                    >
                                        <div className="flex items-center gap-6 md:gap-12">
                                            <span className="font-mono-eth text-[10px] font-light text-black/30">
                                                {String(i + 1).padStart(2, '0')}
                                            </span>
                                            <span className="text-2xl md:text-4xl font-light tracking-tight italic text-[#171717] group-hover:translate-x-3 transition-transform duration-500">
                                                {link.title}
                                            </span>
                                        </div>
                                        <ArrowUpRight className="w-5 h-5 text-black/20 group-hover:text-[#171717] transition-colors duration-500" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* SKILLS */}
                    {profile.skills && profile.skills.length > 0 && (
                        <div className="mb-32 space-y-12 stagger-4">
                            <div className="flex justify-between items-end archival-border-b pb-4">
                                <h2 className="font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em] text-black/40">Taxonomy / Skillset</h2>
                                <Bookmark className="w-4 h-4 text-black/30" />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-8">
                                {profile.skills.map((skill, i) => (
                                    <div key={i} className="group relative">
                                        <span className="text-sm font-medium tracking-wide italic text-[#171717] group-hover:pl-2 transition-all duration-300">
                                            {skill}
                                        </span>
                                        <div className="absolute left-0 bottom-[-4px] w-0 h-[1px] bg-[#171717] group-hover:w-full transition-all duration-500" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <div className="space-y-16 mb-32 stagger-4">
                            <div className="flex flex-col items-center gap-8 text-center">
                                <PenTool className="w-5 h-5 text-black/30" />
                                <div className="h-24 w-[1px] bg-gradient-to-b from-black/20 to-transparent" />
                                <h2 className="font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em] text-black/40">Interactive Exhibition</h2>
                            </div>
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                layout="grid"
                                themeName="etherealmono"
                            />
                        </div>
                    )}

                    {/* FOOTER — Branding burada, sayfanın içinde */}
                 {/* FOOTER — Branding buradan çıkarıldı */}
                    <footer className="py-24 archival-border-t flex flex-col justify-between items-start gap-12 stagger-4">
                        <div className="space-y-6">
                            <h3 className="text-3xl font-light italic text-[#171717]">{profile.name}</h3>
                            <div className="space-y-2 font-mono-eth text-[9px] uppercase tracking-[0.2em] text-black/40">
                                <p>Archival Series — Vol. {new Date().getFullYear()}</p>
                                <p className="max-w-[250px] leading-relaxed normal-case tracking-normal font-sans text-black/50 text-xs">
                                    Certified digital twin. Data secured via encryption protocols.
                                </p>
                            </div>
                        </div>
                    </footer>
                </div>

                {/* ─────────────────────────────────────────────
                    BRANDING / TWINLY — Sol altta sabit
                ───────────────────────────────────────────── */}
                <div className="fixed bottom-8 left-6 md:left-8 z-50 pointer-events-auto">
                    <Branding 
                        left 
                        className="opacity-40 hover:opacity-100 transition-opacity duration-500 grayscale hover:grayscale-0 mix-blend-multiply" 
                    />
                </div>

                {/* ─────────────────────────────────────────────
                    CHAT FAB — Sağ altta sabit
                ───────────────────────────────────────────── */}
                <div className="fixed bottom-8 right-6 md:right-8 z-50 pointer-events-auto">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="group flex items-center gap-3 bg-[#171717] text-[#fbfaf5] px-7 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-all duration-500 font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em]"
                    >
                        {isChatOpen
                            ? <><X className="w-3.5 h-3.5" /> Close Dossier</>
                            : <><Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-500" /> Archival Assistant</>
                        }
                    </button>
                </div>
                </div>

                {/* ─────────────────────────────────────────────
                    CHAT FAB — sayfanın sağ alt köşesinde sabit
                    (eski "bottom tab" kaldırıldı, sağ köşeye taşındı)
                ───────────────────────────────────────────── */}
                <div className="fixed bottom-8 right-8 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="group flex items-center gap-3 bg-[#171717] text-[#fbfaf5] px-7 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-all duration-500 font-mono-eth text-[9px] font-bold uppercase tracking-[0.4em]"
                    >
                        {isChatOpen
                            ? <><X className="w-3.5 h-3.5" /> Close Dossier</>
                            : <><Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-500" /> Archival Assistant</>
                        }
                    </button>
                </div>

                {/* ═══════════════════════════════════════════════
                    CHAT MODAL
                    Mobil  : bottom-0, full width, h-[88vh]
                    Desktop: bottom-28, right-8, 600×80vh
                    Yapı   : header (flex-shrink-0) + body (flex-1)
                ═══════════════════════════════════════════════ */}
                {isChatOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-40 bg-[#fbfaf5]/80 backdrop-blur-md cursor-crosshair animate-in fade-in duration-300"
                            onClick={() => setIsChatOpen(false)}
                        />

                        {/* Modal */}
                        <div className="fixed z-50 flex flex-col overflow-hidden
                            animate-in slide-in-from-bottom-10 fade-in duration-500
                            bottom-0 left-0 right-0 h-[88vh] rounded-t-2xl
                            md:bottom-28 md:right-8 md:left-auto md:w-[600px] md:h-[80vh] md:max-h-[720px] md:rounded-none
                            bg-[#fbfaf5] archival-border
                            shadow-[0_30px_80px_rgba(0,0,0,0.2)]
                        ">
                            {/* Header — flex-shrink-0 */}
                            <div className="flex-shrink-0 p-8 md:p-10 archival-border-b bg-[url('/noise.svg')] bg-blend-color-burn flex items-start justify-between">
                                <div>
                                    <h2 className="text-3xl font-light italic text-[#171717]">Inquiry System</h2>
                                    <p className="font-mono-eth text-[9px] font-bold uppercase tracking-[0.3em] text-black/40 mt-3 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-black/40 animate-pulse inline-block" />
                                        Neural Connection Active
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="text-black/40 hover:text-black hover:rotate-90 transition-all duration-300 mt-1"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Chat Body — flex-1 min-h-0 */}
                            <div className="flex-1 min-h-0 bg-transparent ethereal-chat-body">
                                <WidgetThemeProvider themeName="etherealmono">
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
                    </>
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />
        </SessionProvider>
    );
}
