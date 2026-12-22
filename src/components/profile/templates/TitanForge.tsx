"use client";

import React, { useState, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowRight, MessageSquare, X, Zap, Shield, Terminal } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

// --- TİPLER ---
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

interface ChatPanelProps {
    profile: ProfileData;
    onClose: () => void;
    onBookingIntent: () => void;
}

// --- ALT BİLEŞENLER ---

/**
 * ChatPanel Bileşeni:
 * Yazı yazma alanının her zaman en altta sabit kalması için 
 * overflow-hidden ve absolute inset-0 teknikleri uygulandı.
 * Yükseklik 650px'e çıkarılarak daha geniş bir alan sağlandı.
 */
const ChatPanel: React.FC<ChatPanelProps> = ({ profile, onClose, onBookingIntent }) => {
    return (
        <>
            <div
                className="fixed inset-0 bg-black/80 z-40 sm:bg-black/40 backdrop-blur-sm"
                onClick={onClose}
            />
            
            <div className="fixed top-0 left-0 w-full h-[100dvh] sm:top-auto sm:left-auto sm:bottom-24 sm:right-6 z-50 sm:w-[400px] sm:h-[650px] sm:max-h-[85vh] metal-surface sm:border sm:border-[#2a2a2a] flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.8)] sm:rounded-none">
                
                <div className="shrink-0 p-4 border-b border-o-zinc-800 flex items-center justify-between bg-[#0f0f0f]">
                    <div className="flex items-center gap-3">
                        <Terminal className="w-4 h-4 text-[#ff6b00]" />
                        {/* HATA BURADAYDI: > karakteri süslü parantez içine alındı */}
                        <span className="text-sm font-mono text-[#ff6b00]">{" >_ "} COMM_INTERFACE</span>
                    </div>
                    <button onClick={onClose} className="p-1 text-o-zinc-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 bg-[#0a0a0a] relative overflow-hidden">
                    <div className="absolute inset-0 w-full h-full flex flex-col">
                        <WidgetThemeProvider themeName="titanforge">
                            <ChatInterface
                                username={profile.username}
                                userName={profile.name}
                                avatarUrl={profile.avatarUrl ?? undefined}
                                onBookingIntent={onBookingIntent}
                                transparent={true}
                            />
                        </WidgetThemeProvider>
                    </div>
                </div>
            </div>
        </>
    );
};


// --- ANA BİLEŞEN ---
export function TitanForge({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleChatToggle = useCallback(() => {
        setIsChatOpen((prev) => !prev);
    }, []);

    const handleBookingOpen = useCallback(() => {
        setShowBooking(true);
    }, []);

    const handleBookingClose = useCallback(() => {
        setShowBooking(false);
    }, []);

    return (
        <SessionProvider>
            {/* CSS Kalıcılığı: Koyu Tema Zorunlu Kılındı */}
            <div style={{ colorScheme: 'dark' }} className="dark bg-[#0a0a0a] min-h-screen text-white font-mono selection:bg-[#ff6b00] selection:text-black">
                <style dangerouslySetInnerHTML={{
                    __html: `
                    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

                    .font-display { font-family: 'Bebas Neue', sans-serif; }
                    .font-mono { font-family: 'JetBrains Mono', monospace; }

                    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                    .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0a; }
                    .custom-scrollbar::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }
                    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #ff6b00; }

                    @keyframes scan-line {
                        0% { top: -100%; }
                        100% { top: 100%; }
                    }

                    @keyframes glitch {
                        0%, 100% { transform: translate(0); }
                        20% { transform: translate(-2px, 2px); }
                        40% { transform: translate(-2px, -2px); }
                        60% { transform: translate(2px, 2px); }
                        80% { transform: translate(2px, -2px); }
                    }

                    .titan-bg {
                        background-color: #0a0a0a;
                        background-image: 
                            linear-gradient(rgba(255, 107, 0, 0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255, 107, 0, 0.03) 1px, transparent 1px);
                        background-size: 50px 50px;
                    }

                    .metal-surface {
                        background: linear-gradient(180deg, #1a1a1a 0%, #0f0f0f 50%, #1a1a1a 100%);
                    }

                    .scanline::before {
                        content: '';
                        position: absolute;
                        top: -100%;
                        left: 0;
                        right: 0;
                        height: 100px;
                        background: linear-gradient(to bottom, transparent, rgba(255, 107, 0, 0.1), transparent);
                        animation: scan-line 4s linear infinite;
                        pointer-events: none;
                    }

                    .link-industrial {
                        background: linear-gradient(90deg, #0f0f0f 0%, #1a1a1a 100%);
                        border-left: 4px solid #ff6b00;
                        transition: all 0.3s ease;
                    }

                    .link-industrial:hover {
                        background: linear-gradient(90deg, #1a1a1a 0%, #252525 100%);
                        border-left-width: 8px;
                        transform: translateX(4px);
                    }

                    .glitch:hover {
                        animation: glitch 0.3s ease infinite;
                    }
                `}} />

                <div className="titan-bg min-h-screen relative overflow-hidden">
                    {/* Yarı Saydam Izgara Çizgileri */}
                    <div className="fixed inset-0 pointer-events-none z-0">
                        <div className="absolute top-0 left-4 sm:left-8 w-px h-full bg-gradient-to-b from-transparent via-[#ff6b00]/20 to-transparent" />
                        <div className="absolute top-0 right-4 sm:right-8 w-px h-full bg-gradient-to-b from-transparent via-[#ff6b00]/20 to-transparent" />
                        <div className="absolute top-4 sm:top-8 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#ff6b00]/20 to-transparent" />
                    </div>

                    {/* Header */}
                    <header className="fixed top-0 left-0 right-0 z-30 bg-[#0a0a0a]/80 backdrop-blur-sm border-b border-[#2a2a2a] sm:border-none sm:bg-transparent sm:backdrop-blur-none">
                        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6">
                            <nav className="flex justify-between items-center">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-[#ff6b00]" />
                                    <span className="font-display text-xl sm:text-2xl tracking-widest">TITAN<span className="text-[#ff6b00]">FORGE</span></span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] sm:text-xs text-[#ff6b00] font-mono">
                                    <Terminal className="w-3 h-3 sm:w-4 sm:h-4" />
                                    <span>SYS_ONLINE</span>
                                    <span className="w-2 h-2 rounded-full bg-[#ff6b00] animate-pulse" />
                                </div>
                            </nav>
                        </div>
                    </header>

                    {/* Main Content */}
                    <main className="relative z-10 pt-24 sm:pt-32 pb-24 px-4 sm:px-8">
                        <div className="max-w-4xl mx-auto">
                            
                            {/* Hero Section */}
                            <div className="relative metal-surface border border-[#2a2a2a] rounded-none p-6 sm:p-8 md:p-12 mb-8 scanline overflow-hidden group">
                                <div className="absolute top-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#ff6b00] opacity-50 group-hover:opacity-100 transition-opacity" />
                                <div className="absolute top-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-[#ff6b00] opacity-50 group-hover:opacity-100 transition-opacity" />
                                <div className="absolute bottom-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-[#ff6b00] opacity-50 group-hover:opacity-100 transition-opacity" />
                                <div className="absolute bottom-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#ff6b00] opacity-50 group-hover:opacity-100 transition-opacity" />

                                <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
                                    <div className="relative shrink-0">
                                        <div className="absolute -inset-1 bg-[#ff6b00]/20 animate-pulse" />
                                        <Avatar className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-none border-2 border-[#ff6b00]">
                                            <AvatarImage src={profile.avatarUrl ?? ""} alt={profile.name} className="object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                                            <AvatarFallback className="rounded-none text-3xl sm:text-4xl font-display bg-[#1a1a1a] text-[#ff6b00]">
                                                {profile.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                    </div>

                                    <div className="flex-1 text-center md:text-left">
                                        <p className="text-[10px] sm:text-xs text-[#ff6b00] mb-2 tracking-[0.3em]">// OPERATIVE</p>
                                        <h1 className="font-display text-4xl sm:text-5xl md:text-7xl tracking-wider mb-2 glitch">
                                            {profile.name.toUpperCase()}
                                        </h1>
                                        {profile.headline && (
                                            <p className="text-o-zinc-400 text-xs sm:text-sm max-w-md mx-auto md:mx-0">
                                                {profile.headline}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Stats / Skills */}
                            {profile.skills.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-8">
                                    {profile.skills.slice(0, 4).map((skill, i) => (
                                        <div key={i} className="metal-surface border border-[#2a2a2a] p-3 sm:p-4 text-center hover:border-[#ff6b00]/50 transition-colors">
                                            <div className="text-[10px] sm:text-xs text-o-zinc-500 mb-1">SKILL_{String(i + 1).padStart(2, '0')}</div>
                                            <div className="text-xs sm:text-sm text-[#ff6b00] font-semibold truncate" title={skill}>{skill.toUpperCase()}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Bio */}
                            {profile.bio && (
                                <div className="metal-surface border border-[#2a2a2a] p-5 sm:p-6 mb-8">
                                    <div className="flex items-center gap-2 mb-4 border-b border-o-zinc-800 pb-2">
                                        <div className="w-2 h-2 bg-[#ff6b00] animate-pulse" />
                                        <span className="text-[10px] sm:text-xs text-o-zinc-400 tracking-widest">MISSION_BRIEF</span>
                                    </div>
                                    <p className="text-o-zinc-300 leading-relaxed text-sm sm:text-base">
                                        {profile.bio}
                                    </p>
                                </div>
                            )}

                            {/* Links */}
                            {profile.links.length > 0 && (
                                <div className="mb-8">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Zap className="w-4 h-4 text-[#ff6b00]" />
                                        <span className="text-[10px] sm:text-xs text-o-zinc-500 tracking-widest">ACCESS_POINTS</span>
                                    </div>
                                    <div className="space-y-2 sm:space-y-3">
                                        {profile.links.map((link, index) => (
                                            <a
                                                key={index}
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="link-industrial block p-4 group border border-transparent hover:border-o-zinc-800 focus:outline-none focus:ring-1 focus:ring-[#ff6b00]"
                                                aria-label={`${link.title} linkine git`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3 sm:gap-4">
                                                        <span className="text-[10px] sm:text-xs text-o-zinc-600 font-mono">[{String(index + 1).padStart(2, '0')}]</span>
                                                        <span className="text-sm sm:text-lg text-o-zinc-200 group-hover:text-[#ff6b00] transition-colors font-semibold">
                                                            {link.title}
                                                        </span>
                                                    </div>
                                                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-o-zinc-600 group-hover:text-[#ff6b00] group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* DYNAMIC WIDGETS */}
                            {profile.parsedWidgetSettings && (
                                <div className="mb-12">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products ?? []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="titanforge"
                                    />
                                </div>
                            )}

                            {/* CTA */}
                            <div className="text-center mt-12 mb-8">
                                <Button
                                    onClick={handleBookingOpen}
                                    className="w-full sm:w-auto bg-[#ff6b00] hover:bg-[#ff8533] text-black font-display text-xl sm:text-2xl tracking-widest px-8 sm:px-12 py-6 sm:py-8 rounded-none transition-all hover:shadow-[0_0_30px_rgba(255,107,0,0.4)] hover:-translate-y-1"
                                >
                                    INITIATE_CONTACT
                                </Button>
                            </div>
                        </div>
                    </main>

                    {/* Chat FAB (Floating Action Button) */}
                    <div className="fixed bottom-6 right-6 z-40 sm:z-50">
                        <Button
                            onClick={handleChatToggle}
                            aria-expanded={isChatOpen}
                            aria-label="Comm Interface Aç/Kapat"
                            className={`w-14 h-14 rounded-none shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all duration-300 ${isChatOpen
                                ? 'bg-[#1a1a1a] border border-[#ff6b00] text-[#ff6b00] hover:bg-o-zinc-800'
                                : 'bg-[#ff6b00] text-black hover:bg-[#ff8533] hover:scale-105 hover:shadow-[0_0_20px_rgba(255,107,0,0.4)]'
                                }`}
                        >
                            {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                        </Button>
                    </div>

                    {/* Ayrıştırılmış Chat Paneli */}
                    {isChatOpen && (
                        <ChatPanel 
                            profile={profile} 
                            onClose={handleChatToggle} 
                            onBookingIntent={handleBookingOpen} 
                        />
                    )}

                    <BookingModal
                        isOpen={showBooking}
                        onClose={handleBookingClose}
                        hostUsername={profile.username}
                        hostName={profile.name}
                    />

                    {/* Integrated Branding */}
                    <div className="pointer-events-none pb-6">
                        <Branding left className="bottom-6 left-6" />
                    </div>
                </div>
            </div>
        </SessionProvider>
    );
}
