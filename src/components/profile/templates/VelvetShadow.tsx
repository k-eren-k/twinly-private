"use client";

import { useState, useCallback } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowUpRight, MessageSquare, X, Crown, Diamond, Star } from "lucide-react";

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

export function VelvetShadow({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const toggleChat = useCallback(() => setIsChatOpen(prev => !prev), []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Montserrat:wght@200;300;400;500;600&display=swap');

                .font-serif { font-family: 'Cormorant', serif; }
                .font-sans { font-family: 'Montserrat', sans-serif; }

                /* Lüks Altın Kaydırma Çubuğu */
                .velvet-scroll::-webkit-scrollbar { width: 4px; }
                .velvet-scroll::-webkit-scrollbar-track { background: #0d0812; }
                .velvet-scroll::-webkit-scrollbar-thumb { 
                    background: linear-gradient(to bottom, #b8860b, #daa520);
                    border-radius: 10px; 
                }

                @keyframes shimmer-gold {
                    0% { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }

                .velvet-bg {
                    background: linear-gradient(135deg, #0d0812 0%, #1a0f20 50%, #0d0812 100%);
                }

                .gold-gradient {
                    background: linear-gradient(90deg, #b8860b 0%, #ffd700 25%, #daa520 50%, #ffd700 75%, #b8860b 100%);
                    background-size: 200% auto;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    animation: shimmer-gold 3s linear infinite;
                }

                .gold-border { border: 1px solid rgba(218, 165, 32, 0.3); }

                .luxury-glass {
                    background: linear-gradient(135deg, rgba(26, 15, 32, 0.9) 0%, rgba(13, 8, 18, 0.95) 100%);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(218, 165, 32, 0.15);
                }

                .link-velvet { transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
                .link-velvet:hover {
                    background: linear-gradient(90deg, rgba(218, 165, 32, 0.1) 0%, transparent 100%);
                    border-color: rgba(218, 165, 32, 0.4);
                    padding-left: 2rem;
                }

                .floating { animation: float 6s ease-in-out infinite; }
            `}} />

            <div suppressHydrationWarning className="min-h-screen velvet-bg text-white font-sans overflow-x-hidden">
                {/* Dekoratif Arkaplan */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-8 left-8 w-32 h-32 border-l border-t border-[#daa520]/20" />
                    <div className="absolute top-8 right-8 w-32 h-32 border-r border-t border-[#daa520]/20" />
                    <Diamond className="absolute top-1/4 left-1/4 w-4 h-4 text-[#daa520]/20 floating" style={{ animationDelay: '0s' }} />
                    <div className="absolute top-1/4 right-1/3 w-64 h-64 rounded-full bg-gradient-to-br from-o-purple-900/20 to-transparent blur-3xl" />
                </div>

                {/* Header */}
                <header className="fixed top-0 left-0 right-0 z-40 p-6">
                    <nav className="max-w-4xl mx-auto flex justify-between items-center">
                        <Crown className="w-6 h-6 text-[#daa520]" />
                        <div className="flex items-center gap-2 text-[10px] sm:text-xs tracking-[0.3em] text-[#daa520]/60">
                            <Star className="w-3 h-3" />
                            <span>PRIVATE PORTFOLIO</span>
                            <Star className="w-3 h-3" />
                        </div>
                    </nav>
                </header>

                {/* Main Content */}
                <main className="relative z-10 pt-32 pb-24 px-6">
                    <div className="max-w-2xl mx-auto">
                        {/* Profile Card */}
                        <div className="luxury-glass rounded-3xl p-8 md:p-14 mb-10 text-center relative overflow-hidden">
                            <div className="relative inline-block mb-8">
                                <div className="absolute -inset-4 rounded-full bg-[#daa520]/10 blur-xl animate-pulse" />
                                <Avatar className="relative w-28 h-28 border-2 border-[#daa520] p-1 bg-[#0d0812]">
                                    <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover rounded-full" />
                                    <AvatarFallback className="text-3xl font-serif italic text-[#daa520]">
                                        {profile.name.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                            </div>

                            <h1 className="font-serif text-5xl md:text-7xl italic mb-4">
                                <span className="gold-gradient">{profile.name}</span>
                            </h1>

                            {profile.headline && (
                                <p className="text-o-zinc-400 text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-8 font-light">
                                    {profile.headline}
                                </p>
                            )}

                            {profile.bio && (
                                <p className="font-serif text-xl md:text-2xl text-o-zinc-300 italic leading-relaxed max-w-lg mx-auto mb-10">
                                    "{profile.bio}"
                                </p>
                            )}

                            <Button
                                onClick={() => setShowBooking(true)}
                                className="bg-gradient-to-r from-[#b8860b] via-[#daa520] to-[#b8860b] text-[#0d0812] font-sans font-bold tracking-[0.2em] px-12 py-7 rounded-full hover:shadow-[0_0_50px_rgba(218,165,32,0.4)] transition-all hover:scale-105"
                            >
                                REQUEST AUDIENCE
                            </Button>
                        </div>

                        {/* Links */}
                        <div className="space-y-4">
                            {profile.links.map((link, index) => (
                                <a
                                    key={index}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-velvet luxury-glass rounded-2xl px-6 py-5 flex items-center justify-between group border border-[#daa520]/10"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-[#daa520]/40 font-serif italic text-lg">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <span className="text-sm font-medium tracking-wide group-hover:text-[#daa520] transition-colors">
                                            {link.title.toUpperCase()}
                                        </span>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-o-zinc-600 group-hover:text-[#daa520] group-hover:-translate-y-1 group-hover:translate-x-1 transition-all" />
                                </a>
                            ))}
                        </div>

                        {/* WIDGETS */}
                        {profile.parsedWidgetSettings && (
                            <div className="mt-16">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="lg"
                                    themeName="velvetshadow"
                                />
                            </div>
                        )}
                    </div>
                </main>

                {/* Chat FAB */}
                <div className="fixed bottom-8 right-8 z-50">
                    <Button
                        onClick={toggleChat}
                        className={`w-16 h-16 rounded-full shadow-2xl transition-all duration-500 ${isChatOpen
                            ? 'bg-o-zinc-900 border border-[#daa520] text-[#daa520] rotate-90'
                            : 'bg-gradient-to-r from-[#b8860b] to-[#daa520] text-[#0d0812] hover:scale-110 hover:shadow-[0_0_30px_rgba(218,165,32,0.5)]'
                            }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* Chat Panel - Tam Optimize Edilmiş Bölüm */}
                {isChatOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 sm:bg-black/40"
                            onClick={toggleChat}
                        />
                        <div className="fixed inset-0 sm:inset-auto sm:bottom-28 sm:right-8 z-50 w-full h-full sm:w-[420px] sm:h-[650px] sm:max-h-[80vh] luxury-glass sm:rounded-3xl overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-[#daa520]/30">
                            
                            {/* Chat Header */}
                            <div className="shrink-0 p-5 border-b border-[#daa520]/20 flex items-center justify-between bg-[#1a0f20]">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full border border-[#daa520]/50 flex items-center justify-center bg-[#0d0812]">
                                        <Crown className="w-4 h-4 text-[#daa520]" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-[#daa520] tracking-widest uppercase">Concierge</p>
                                        <p className="text-[10px] text-o-zinc-500 uppercase tracking-tighter font-medium">Secure Line Active</p>
                                    </div>
                                </div>
                                <button onClick={toggleChat} className="sm:hidden p-2 text-o-zinc-400">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Chat Body & Input Wrapper */}
                            <div className="flex-1 relative bg-[#0d0812]/40 velvet-scroll">
                                {/* Bu absolute wrapper ChatInterface'in yazı kısmını aşağı sabitler */}
                                <div className="absolute inset-0 flex flex-col">
                                    <WidgetThemeProvider themeName="velvetshadow">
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
                    </>
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <div className="pb-12 opacity-50 hover:opacity-100 transition-opacity">
                    <Branding left className="bottom-8 left-8" />
                </div>
            </div>
        </SessionProvider>
    );
}
