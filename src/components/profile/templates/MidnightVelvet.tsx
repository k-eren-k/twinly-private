"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageSquare, X, Crown, Diamond, Star, Award, Sparkles } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link {
    title: string;
    url: string;
    icon?: string;
}

interface ProfileData {
    name: string;
    username: string;
    headline: string | null;
    bio: string | null;
    avatarUrl: string | null;
    links: Link[];
    skills: string[];
    theme?: string;
    parsedWidgetSettings?: WidgetSettings;
    products?: Product[];
}

export function MidnightVelvet({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');

                .font-royal { font-family: 'Cinzel', serif; }
                .font-elegant { font-family: 'Playfair Display', serif; }

                @keyframes shimmer-gold-text {
                    0% { background-position: -100%; }
                    100% { background-position: 200%; }
                }

                @keyframes dust-float {
                    0% { opacity: 0; transform: translateY(10px); }
                    50% { opacity: 1; }
                    100% { opacity: 0; transform: translateY(-20px); }
                }

                .bg-midnight-velvet {
                    background-color: #050206;
                    background-image: 
                        radial-gradient(circle at 50% 0%, #1a0b1f 0%, #050206 60%),
                        repeating-linear-gradient(45deg, rgba(218,165,32,0.02) 0px, rgba(218,165,32,0.02) 1px, transparent 1px, transparent 20px);
                }

                .gold-gradient-text {
                    background: linear-gradient(
                        to right,
                        #bf953f,
                        #fcf6ba,
                        #b38728,
                        #fbf5b7,
                        #aa771c
                    );
                    background-size: 200% auto;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: shimmer-gold-text 5s linear infinite;
                }

                .velvet-card {
                    background: rgba(20, 10, 25, 0.4);
                    backdrop-filter: blur(12px);
                    border: 1px solid rgba(218, 165, 32, 0.15);
                    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
                    transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .velvet-card:hover {
                    border-color: rgba(218, 165, 32, 0.4);
                    box-shadow: 0 10px 40px rgba(0,0,0,0.6), 0 0 15px rgba(218, 165, 32, 0.1);
                    transform: translateY(-3px);
                }

                .gold-dust {
                    position: absolute;
                    width: 2px;
                    height: 2px;
                    background: #ffd700;
                    border-radius: 50%;
                    animation: dust-float 4s infinite linear;
                }

                /* ───────────────────────────────────────────
                   CHAT DRAWER — layout fix
                   mesaj alanı scroll, input altta sabit
                ─────────────────────────────────────────── */
                .velvet-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .velvet-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .velvet-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .velvet-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .velvet-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div suppressHydrationWarning className="min-h-screen bg-midnight-velvet text-[#e0d0e5] font-elegant relative overflow-clip">

                {/* DECORATIVE LAYERS */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#b38728] to-transparent opacity-50" />
                    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#b38728] to-transparent opacity-50" />
                    {Array.from({ length: 20 }).map((_, i) => (
                        <div
                            key={i}
                            className="gold-dust"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 5}s`,
                                opacity: Math.random() * 0.5 + 0.2
                            }}
                        />
                    ))}
                </div>

                {/* HEADER */}
                <header className="fixed top-0 left-0 right-0 z-40 p-6 flex justify-center">
                    <div className="px-8 py-3 bg-black/40 backdrop-blur-md rounded-full border border-[#b38728]/30 flex items-center gap-4 shadow-2xl">
                        <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#daa520]" />
                        <span className="font-royal text-[#daa520] tracking-[0.2em] text-sm flex items-center gap-2">
                            <Crown className="w-4 h-4" /> ROYAL_TIER
                        </span>
                        <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#daa520]" />
                    </div>
                </header>

                {/* MAIN CONTENT */}
                <main className="relative z-10 pt-36 pb-24 px-6 md:px-12 max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-12">

                        {/* LEFT: PROFILE */}
                        <div className="md:col-span-12 lg:col-span-5 lg:sticky lg:top-36 lg:self-start flex flex-col items-center lg:items-start text-center lg:text-left">
                            <div className="relative mb-8 group cursor-pointer">
                                <div className="absolute -inset-4 border-2 border-[#b38728]/20 rounded-full scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-700" />
                                <div className="absolute -inset-2 border border-[#b38728]/50 rounded-full scale-95 group-hover:scale-100 transition-all duration-500" />
                                <Avatar className="w-40 h-40 rounded-full border-4 border-[#050206] shadow-2xl relative z-10">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                    <AvatarFallback className="bg-[#120815] text-[#b38728] font-royal text-4xl">M</AvatarFallback>
                                </Avatar>
                            </div>

                            <h1 className="font-royal text-5xl md:text-6xl font-bold mb-4 tracking-tight">
                                <span className="gold-gradient-text">{profile.name}</span>
                            </h1>

                            <h2 className="text-[#b38728]/80 text-sm font-royal tracking-[0.2em] uppercase mb-6 flex items-center gap-3">
                                <div className="h-px w-6 bg-[#b38728]/40" />
                                {profile.username}
                                <div className="h-px w-6 bg-[#b38728]/40" />
                            </h2>

                            {profile.headline && (
                                <p className="text-xl text-o-zinc-300 italic font-light leading-relaxed mb-8">
                                    "{profile.headline}"
                                </p>
                            )}

                            <Button
                                onClick={() => setShowBooking(true)}
                                className="bg-[#b38728] text-black hover:bg-[#d4af37] font-royal font-bold tracking-widest px-8 py-6 rounded-sm w-full md:w-auto min-w-[200px] shadow-[0_0_20px_rgba(179,135,40,0.2)] hover:shadow-[0_0_30px_rgba(179,135,40,0.4)] transition-all"
                            >
                                INQUIRE NOW
                            </Button>

                            <div className="mt-10 flex flex-wrap justify-center lg:justify-start gap-2">
                                {profile.skills.map((skill, i) => (
                                    <span key={i} className="px-3 py-1.5 border border-[#b38728]/20 text-[#b38728]/80 text-xs tracking-wider rounded-sm hover:bg-[#b38728]/10 hover:border-[#b38728]/50 transition-colors uppercase font-royal">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT: CONTENT */}
                        <div className="md:col-span-12 lg:col-span-7 flex flex-col gap-10">
                            {profile.bio && (
                                <div className="velvet-card p-10 relative">
                                    <Diamond className="absolute top-4 right-4 w-4 h-4 text-[#b38728]/30" />
                                    <p className="text-lg leading-loose text-o-zinc-300 font-light">
                                        <span className="text-[#b38728] text-4xl float-left mr-2 mt-[-10px] font-royal">"</span>
                                        {profile.bio}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-4">
                                <h3 className="text-[#b38728] font-royal tracking-widest text-sm uppercase mb-6 pl-2 border-l-2 border-[#b38728]">
                                    Direct Channels
                                </h3>
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group velvet-card p-6 flex items-center justify-between hover:bg-[#1a0b1f]/80"
                                    >
                                        <div className="flex items-center gap-6">
                                            <span className="font-royal text-[#b38728]/40 text-2xl group-hover:text-[#b38728] transition-colors font-bold">
                                                {(i + 1).toString().padStart(2, '0')}
                                            </span>
                                            <div>
                                                <h4 className="font-royal text-lg text-white group-hover:translate-x-1 transition-transform">
                                                    {link.title}
                                                </h4>
                                                <span className="text-xs text-[#b38728]/50 font-sans tracking-wide group-hover:text-[#b38728]/80 transition-colors">
                                                    SECURE ACCESS
                                                </span>
                                            </div>
                                        </div>
                                        <div className="w-10 h-10 border border-[#b38728]/20 flex items-center justify-center rounded-full group-hover:bg-[#b38728] group-hover:text-black transition-all">
                                            <ArrowUpRight className="w-4 h-4" />
                                        </div>
                                    </a>
                                ))}

                                {profile.parsedWidgetSettings && (
                                    <div className="mt-6">
                                        <WidgetRenderer
                                            settings={profile.parsedWidgetSettings}
                                            products={profile.products || []}
                                            username={profile.username}
                                            spacing="lg"
                                            themeName="midnightvelvet"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>

                {/* CHAT FAB */}
                <div className="fixed bottom-10 right-10 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-16 h-16 rounded-full shadow-[0_5px_30px_rgba(0,0,0,0.5)] transition-transform duration-300 border border-[#b38728]/40 ${
                            isChatOpen
                                ? 'bg-[#1a0b1f] text-[#b38728]'
                                : 'bg-[#b38728] text-black hover:scale-110'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT DRAWER
                    Mobil  : bottom-0, full width, h-[80vh]
                    Desktop: bottom-28, right-10, 450×620px
                    Yapı   : header (sabit) + chat body (esnek)
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                            onClick={() => setIsChatOpen(false)}
                        />

                        <div className="fixed z-50 flex flex-col overflow-hidden
                            animate-in slide-in-from-bottom-5 fade-in duration-500
                            bottom-0 left-0 right-0 h-[80vh] rounded-t-[2rem]
                            md:bottom-28 md:right-10 md:left-auto md:w-[450px] md:h-[620px]
                            md:rounded-tr-3xl md:rounded-tl-3xl md:rounded-bl-3xl md:rounded-br-none
                            bg-[#0a050d] border border-[#b38728]/30
                            shadow-[0_0_60px_rgba(0,0,0,0.8),0_0_30px_rgba(179,135,40,0.05)]
                        ">
                            {/* Header — flex-shrink-0 */}
                            <div className="flex-shrink-0 h-16 bg-[#150a18] border-b border-[#b38728]/20 flex items-center px-6 justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-2.5 h-2.5 bg-[#b38728] rounded-full animate-pulse" />
                                        <div className="absolute inset-0 bg-[#b38728] rounded-full animate-ping opacity-20" />
                                    </div>
                                    <span className="font-royal text-[#b38728] tracking-widest text-sm font-bold">CONCIERGE</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <ActivityIcon />
                                    <button
                                        onClick={() => setIsChatOpen(false)}
                                        className="w-8 h-8 rounded-full border border-[#b38728]/20 flex items-center justify-center text-[#b38728]/50 hover:text-[#b38728] hover:border-[#b38728]/50 transition-all"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Chat Body — flex-1 min-h-0, velvet-chat-body override */}
                            <div className="flex-1 min-h-0 bg-black/50 velvet-chat-body">
                                <WidgetThemeProvider themeName="midnightvelvet">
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

                <Branding left className="bottom-6" />
            </div>
        </SessionProvider>
    );
}

function ActivityIcon() {
    return (
        <div className="flex gap-1 items-end h-4">
            <div className="w-1 bg-[#b38728]/40 h-2 animate-[pulse_1s_ease-in-out_infinite]" />
            <div className="w-1 bg-[#b38728]/60 h-4 animate-[pulse_1.5s_ease-in-out_infinite]" />
            <div className="w-1 bg-[#b38728]/40 h-3 animate-[pulse_1.2s_ease-in-out_infinite]" />
        </div>
    );
} 
