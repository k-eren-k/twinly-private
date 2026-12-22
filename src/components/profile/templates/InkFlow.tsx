"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageSquare, X, PenTool, Feather, Droplets, Palette } from "lucide-react";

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

export function InkFlow({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,400&family=Montserrat:wght@200;300;400;500&display=swap');

                .font-ink { font-family: 'Cormorant Garamond', serif; }
                .font-clean { font-family: 'Montserrat', sans-serif; }

                @keyframes ink-spread {
                    0% { transform: scale(0.8); opacity: 0; }
                    100% { transform: scale(1.5); opacity: 0.1; }
                }

                @keyframes blob-float {
                    0% { transform: translate(0, 0) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0, 0) scale(1); }
                }

                @keyframes chat-slide-up {
                    from { opacity: 0; transform: translateY(16px) scale(0.98); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }

                .bg-paper {
                    background-color: #f7f5f0;
                    background-image: url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paper)' opacity='0.4'/%3E%3C/svg%3E");
                }

                .ink-blob {
                    position: absolute;
                    filter: blur(40px);
                    opacity: 0.4;
                    z-index: 0;
                    animation: blob-float 20s infinite ease-in-out;
                }

                .ink-card {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(4px);
                    border: 1px solid rgba(0,0,0,0.05);
                    box-shadow: 0 4px 20px rgba(0,0,0,0.03);
                    transition: all 0.4s ease;
                }
                .ink-card:hover {
                    background: rgba(255, 255, 255, 0.9);
                    transform: translateY(-2px);
                    box-shadow: 0 10px 40px rgba(30, 41, 59, 0.1);
                }

                .text-ink {
                    color: #1a1a1a;
                    mix-blend-mode: multiply;
                }

                /* Chat paneli açılış animasyonu */
                .chat-panel {
                    animation: chat-slide-up 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                /* ───────────────────────────────────────────────
                   ChatInterface iç layout override
                   ChatInterface kendi içinde flex col olmalı:
                     - mesaj listesi: flex-1, scroll
                     - input alanı: flex-shrink-0, altta sabit
                ─────────────────────────────────────────────── */
                .inkflow-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .inkflow-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                /* Mesaj scroll alanı */
                .inkflow-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .inkflow-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                /* Input alanı — altta sabit */
                .inkflow-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div suppressHydrationWarning className="min-h-screen w-full bg-paper text-[#2c2c2c] font-clean relative selection:bg-rose-200 overflow-clip">

                {/* --- BACKGROUND BLOBS --- */}
                <div className="ink-blob bg-rose-300 w-[500px] h-[500px] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] top-[-10%] left-[-10%]" />
                <div className="ink-blob bg-blue-200 w-[600px] h-[600px] rounded-[60%_40%_30%_70%/60%_30%_70%_40%] bottom-[-10%] right-[-10%] animation-delay-[2s]" />
                <div className="ink-blob bg-amber-200 w-[400px] h-[400px] rounded-[30%_70%_70%_30%/30%_30%_70%_70%] top-[40%] left-[20%] opacity-20 animation-delay-[5s]" />

                {/* --- MAIN LAYOUT --- */}
                <div className="relative z-10 flex flex-col md:flex-row min-h-screen max-w-7xl mx-auto">

                    {/* LEFT: IDENTITY */}
                    <aside className="w-full md:w-[40%] lg:w-[35%] p-8 md:p-12 md:sticky md:top-0 md:h-screen md:self-start flex flex-col justify-center border-b md:border-b-0 md:border-r border-black/5 bg-white/30 backdrop-blur-sm">
                        <div className="relative mb-8 self-start">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-black/5 rounded-[60%_40%_30%_70%/60%_30%_70%_40%] rotate-12 -z-10" />
                            <Avatar className="w-32 h-32 md:w-40 md:h-40 grayscale contrast-125 border-4 border-white shadow-xl">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="bg-[#1a1a1a] text-white font-ink text-4xl">IF</AvatarFallback>
                            </Avatar>
                        </div>

                        <h1 className="font-ink text-6xl md:text-7xl font-bold leading-[0.9] tracking-tight mb-4 text-ink">
                            {profile.name}
                        </h1>
                        <p className="text-lg text-o-stone-600 font-light italic mb-8 border-l-2 border-rose-300 pl-4">
                            {profile.headline}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-10">
                            {profile.skills.map((skill, i) => (
                                <span key={i} className="px-3 py-1 bg-white/50 border border-o-stone-200 rounded-full text-xs text-o-stone-600 font-medium">
                                    {skill}
                                </span>
                            ))}
                        </div>

                        <Button
                            onClick={() => setShowBooking(true)}
                            className="self-start rounded-full bg-[#1a1a1a] text-white px-8 py-6 hover:bg-o-stone-800 transition-colors shadow-lg shadow-o-stone-900/20"
                        >
                            <PenTool className="w-4 h-4 mr-2" />
                            Commission Work
                        </Button>
                    </aside>

                    {/* RIGHT: CONTENT */}
                    <main className="flex-1 p-8 md:p-16 lg:p-24 flex flex-col gap-16">

                        {profile.bio && (
                            <section>
                                <div className="flex items-center gap-4 mb-6">
                                    <Feather className="w-6 h-6 text-rose-400" />
                                    <h2 className="font-ink text-3xl font-bold italic">The Narrative</h2>
                                </div>
                                <p className="text-xl md:text-2xl leading-loose font-ink text-o-stone-800 bg-white/40 p-8 rounded-tr-[3rem] rounded-bl-[3rem] shadow-sm">
                                    "{profile.bio}"
                                </p>
                            </section>
                        )}

                        <section>
                            <div className="flex items-center gap-4 mb-8">
                                <Palette className="w-6 h-6 text-blue-400" />
                                <h2 className="font-ink text-3xl font-bold italic">Portfolio & Links</h2>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="ink-card rounded-2xl p-6 flex items-center justify-between group"
                                    >
                                        <div className="flex items-center gap-6">
                                            <span className="font-ink text-4xl text-o-stone-300 group-hover:text-o-stone-800 transition-colors">
                                                {(i + 1).toString().padStart(2, '0')}
                                            </span>
                                            <div className="h-10 w-px bg-o-stone-200" />
                                            <div>
                                                <h3 className="font-bold text-lg text-o-stone-800 group-hover:translate-x-1 transition-transform">
                                                    {link.title}
                                                </h3>
                                                <p className="text-xs text-o-stone-500 font-medium tracking-wide">EXPLORE</p>
                                            </div>
                                        </div>
                                        <div className="w-10 h-10 rounded-full border border-o-stone-200 flex items-center justify-center bg-white group-hover:bg-[#1a1a1a] group-hover:text-white transition-all">
                                            <ArrowUpRight className="w-4 h-4" />
                                        </div>
                                    </a>
                                ))}
                            </div>

                            {profile.parsedWidgetSettings && (
                                <div className="mt-12">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="inkflow"
                                    />
                                </div>
                            )}
                        </section>

                        <footer className="mt-auto pt-10 border-t border-black/5 text-center md:text-left text-xs text-o-stone-400 uppercase tracking-widest">
                            © {new Date().getFullYear()} {profile.name} — Crafted with InkFlow
                        </footer>
                    </main>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT OVERLAY — Tamamen yeniden yazıldı

                    Mobil  : ekranın alt %75'ini kaplar (bottom-0, rounded-t)
                    Desktop: sağ alt köşe, 420×600px sabit panel
                    
                    Yapı:
                    [Panel]
                      ├── [Header]      flex-shrink-0  → her zaman üstte
                      └── [Chat Body]   flex-1 min-h-0 → kalan yüksekliği doldurur
                            └── ChatInterface (inkflow-chat-body override ile)
                                  ├── Mesajlar  flex-1, overflow-y-auto
                                  └── Input     flex-shrink-0, altta sabit
                ═══════════════════════════════════════════ */}

                {/* Açma/Kapama Butonu */}
                <div className="fixed bottom-8 right-8 z-50">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-14 h-14 rounded-full shadow-xl transition-all duration-300 md:w-16 md:h-16 ${
                            isChatOpen
                                ? 'bg-white text-o-stone-900 rotate-90 shadow-o-stone-200/80 border border-o-stone-100'
                                : 'bg-[#1a1a1a] text-white hover:scale-110'
                        }`}
                    >
                        {isChatOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    </Button>
                </div>

                {isChatOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 bg-o-stone-300/30 backdrop-blur-[2px] z-40"
                            onClick={() => setIsChatOpen(false)}
                        />

                        {/* Chat Paneli */}
                        <div className={`
                            chat-panel fixed z-50 flex flex-col overflow-hidden
                            bg-[#fffaf5] border border-black/[0.06]
                            shadow-[0_-4px_30px_rgba(0,0,0,0.06),0_20px_60px_rgba(0,0,0,0.14)]
                            
                            bottom-0 left-0 right-0 h-[78vh] rounded-t-[2rem]
                            md:bottom-28 md:right-8 md:left-auto md:w-[420px] md:h-[600px]
                            md:rounded-[1.75rem] md:rounded-bl-[2.5rem]
                        `}>

                            {/* ── Panel Header ── flex-shrink-0, asla küçülmez */}
                            <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-o-stone-100 bg-white/60 backdrop-blur-sm">
                                <div className="flex items-center gap-3">
                                    {/* Canlı göstergesi */}
                                    <div className="relative flex items-center justify-center">
                                        <div className="w-2 h-2 rounded-full bg-o-emerald-400 z-10" />
                                        <div className="absolute w-4 h-4 rounded-full bg-o-emerald-400/30 animate-ping" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-o-stone-800 leading-none font-clean">
                                            {profile.name.split(' ')[0]}'s Assistant
                                        </p>
                                        <p className="text-[10px] text-o-emerald-500 font-medium mt-0.5 tracking-wide uppercase">
                                            Online now
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-8 h-8 rounded-full flex items-center justify-center bg-o-stone-100 hover:bg-o-stone-200 transition-colors text-o-stone-500 hover:text-o-stone-800"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {/* ── Chat Body ──
                                flex-1 min-h-0 → header dışındaki tüm alanı doldurur
                                inkflow-chat-body → ChatInterface iç layout CSS override
                            */}
                            <div className="flex-1 min-h-0 inkflow-chat-body">
                                <WidgetThemeProvider themeName="inkflow">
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
