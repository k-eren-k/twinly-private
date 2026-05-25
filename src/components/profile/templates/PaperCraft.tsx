"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, BookOpen, PenTool, Feather,
    Coffee, ArrowUpRight, Search, Menu
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function PaperCraft({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const paperColor = '#fdfbf7';
    const inkColor = '#2c1810';
    const accentColor = typeof profile.theme === 'string' && profile.theme !== 'custom'
        ? '#8b4513'
        : (profile.colors?.[2] || '#8b4513');

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,300;0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
                
                .font-serif-pro { font-family: 'Crimson Pro', serif; }
                .font-mono-clean { font-family: 'JetBrains Mono', monospace; }
                
                .paper-texture {
                    background-color: ${paperColor};
                    background-image: 
                        linear-gradient(90deg, transparent 50%, rgba(0,0,0,0.02) 50%),
                        linear-gradient(transparent 50%, rgba(0,0,0,0.02) 50%);
                    background-size: 4px 4px;
                }
                
                .noise-overlay {
                    position: fixed;
                    top: 0; left: 0;
                    width: 100%; height: 100%;
                    pointer-events: none;
                    opacity: 0.03;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
                    z-index: 50;
                }

                /* ───────────────────────────────────────────
                   CHAT PANEL — layout fix
                   mesaj alanı scroll, input altta sabit
                ─────────────────────────────────────────── */
                .papercraft-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .papercraft-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .papercraft-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .papercraft-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .papercraft-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div className="min-h-screen paper-texture text-[#2c1810] font-serif-pro selection:bg-[#d2b48c] selection:text-white">
                <div className="noise-overlay" />

                {/* NAVIGATION */}
                <header className="sticky top-0 z-40 bg-[#fdfbf7]/90 backdrop-blur-sm border-b border-[#2c1810]/10 px-6 py-4 flex justify-between items-center">
                    <span className="font-bold text-xl tracking-tight flex items-center gap-2">
                        <Feather className="w-5 h-5" />
                        {profile.name}
                    </span>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden"
                        onClick={() => setShowBooking(true)}
                    >
                        <Menu className="w-5 h-5" />
                    </Button>
                    <div className="hidden md:flex gap-6 text-sm font-medium text-[#5d4037]">
                        <a href="#about" className="hover:text-[#2c1810] transition-colors">About</a>
                        <a href="#widgets" className="hover:text-[#2c1810] transition-colors">Explore</a>
                        <button onClick={() => setShowBooking(true)} className="hover:text-[#2c1810] transition-colors font-bold underline decoration-2 underline-offset-4">
                            Commission
                        </button>
                    </div>
                </header>

                <main className="max-w-4xl mx-auto px-6 py-12 md:py-20 relative z-10">

                    {/* HERO */}
                    <div id="about" className="flex flex-col md:flex-row gap-10 items-start mb-24">
                        <div className="relative shrink-0">
                            <div className="absolute top-2 left-2 w-full h-full border-2 border-[#2c1810] rounded-sm bg-transparent" />
                            <Avatar className="w-32 h-32 md:w-48 md:h-48 rounded-sm border-2 border-[#2c1810] shadow-sm relative z-10 bg-[#f0e6d2]">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="text-3xl font-serif-pro bg-[#f0e6d2] text-[#2c1810]">
                                    {profile.name.slice(0, 2)}
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        <div className="pt-2">
                            <Badge variant="outline" className="mb-4 rounded-full border-[#2c1810] text-[#2c1810] font-mono-clean text-xs uppercase tracking-wider bg-transparent">
                                Editor's Choice
                            </Badge>
                            <h1 className="text-5xl md:text-7xl font-medium leading-[0.9] mb-6 tracking-tight">
                                {profile.headline}
                            </h1>
                            <p className="text-xl md:text-2xl text-[#5d4037] leading-relaxed italic mb-8 border-l-2 border-[#2c1810]/20 pl-6">
                                "{profile.bio}"
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {profile.links.map((link, i) => (
                                    <a
                                        key={i}
                                        href={link.url}
                                        target="_blank"
                                        className="text-sm font-bold uppercase tracking-widest border-b border-[#2c1810] pb-0.5 hover:text-[#8b4513] hover:border-[#8b4513] transition-colors"
                                    >
                                        {link.title}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    <Separator className="bg-[#2c1810]/10 mb-20" />

                    {/* WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <section id="widgets" className="mb-20">
                            <div className="flex items-center gap-4 mb-10">
                                <span className="h-px bg-[#2c1810] w-12" />
                                <h2 className="text-sm font-mono-clean uppercase tracking-widest">Digital Shelf</h2>
                            </div>
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                layout="grid"
                                themeName="papercraft"
                            />
                        </section>
                    )}

                    <footer className="text-center pt-20 border-t border-[#2c1810]/10">
                        <div className="inline-flex items-center gap-2 text-sm text-[#5d4037] font-mono-clean">
                            <Coffee className="w-4 h-4" />
                            <span>Crafted with Twinly PaperCraft</span>
                        </div>
                        <Branding className="mt-4 justify-center" />
                    </footer>
                </main>

                {/* CHAT FAB */}
                <div className="fixed bottom-8 right-8 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-14 h-14 flex items-center justify-center rounded-full shadow-xl transition-all duration-300 ${
                            isChatOpen
                                ? 'bg-[#fdfbf7] text-[#2c1810] border-2 border-[#2c1810] rotate-90'
                                : 'bg-[#2c1810] text-[#fdfbf7] hover:scale-110'
                        }`}
                    >
                        {isChatOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    </button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT PANEL
                    Mobil  : bottom-0, full width, h-[78vh]
                    Desktop: bottom-28, right-8, 400×600px
                    Yapı   : header (sabit) + chat body (esnek)
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <div className="fixed z-40 flex flex-col overflow-hidden
                        bottom-0 left-0 right-0 h-[78vh] rounded-t-2xl
                        md:bottom-28 md:right-8 md:left-auto md:w-[400px] md:h-[600px] md:rounded-lg
                        bg-[#fffaf5] border-2 border-[#2c1810]
                        shadow-[8px_8px_0px_0px_rgba(44,24,16,0.1)]
                    ">
                        {/* Header — flex-shrink-0 */}
                        <div className="flex-shrink-0 px-4 py-3 border-b border-[#2c1810]/10 bg-[#f4ebd0] flex justify-between items-center">
                            <span className="font-bold font-serif-pro text-[#2c1810]">Correspondence</span>
                            <div className="flex items-center gap-3">
                                <div className="flex gap-1">
                                    <div className="w-2 h-2 rounded-full border border-[#2c1810]" />
                                    <div className="w-2 h-2 rounded-full bg-[#2c1810]" />
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-6 h-6 flex items-center justify-center text-[#2c1810]/50 hover:text-[#2c1810] transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Chat Body — flex-1 min-h-0 */}
                        <div className="flex-1 min-h-0 papercraft-chat-body">
                            <WidgetThemeProvider themeName="papercraft">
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
