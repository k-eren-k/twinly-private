"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Crown, Diamond, Sparkles,
    Gem, Star, Wine, ShieldCheck
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function VelvetNoir({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                /* ───────────────────────────────────────────
                   CHAT PANEL — layout fix
                   mesaj alanı scroll, input altta sabit
                ─────────────────────────────────────────── */
                .velvetnoir-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .velvetnoir-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .velvetnoir-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .velvetnoir-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .velvetnoir-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }
            `}} />

            <div className="min-h-screen bg-[#050505] text-[#d4af37] font-serif selection:bg-[#d4af37] selection:text-black overflow-x-hidden">

                {/* GOLD ACCENTS BG */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)] blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)] blur-3xl" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto px-6 py-20">

                    {/* HEADER */}
                    <header className="text-center mb-24 relative">
                        <div className="inline-block relative mb-8 group">
                            <div className="absolute inset-0 rounded-full border border-[#d4af37]/30 scale-110 group-hover:scale-125 transition-transform duration-1000" />
                            <div className="absolute inset-0 rounded-full border border-[#d4af37]/10 scale-125 group-hover:scale-150 transition-transform duration-1000 delay-100" />
                            <Avatar className="w-48 h-48 border-[3px] border-[#d4af37] shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="bg-[#0a0a0a] text-[#d4af37] text-4xl font-serif">
                                    {profile.name.slice(0, 2)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#d4af37] text-black px-4 py-1 text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg">
                                <Crown className="w-3 h-3" />
                                Elite Member
                            </div>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-medium mb-4 tracking-tight text-[#fcfcfc] drop-shadow-[0_2px_10px_rgba(255,255,255,0.1)]">
                            {profile.name}
                        </h1>
                        <p className="text-xl text-[#d4af37]/80 italic max-w-2xl mx-auto leading-relaxed border-t border-b border-[#d4af37]/20 py-4 my-8">
                            {profile.headline}
                        </p>

                        <div className="flex justify-center gap-4">
                            <Button
                                onClick={() => setShowBooking(true)}
                                className="bg-[#d4af37] hover:bg-[#b5952f] text-black font-semibold px-8 h-12 rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all hover:scale-105"
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                Private Access
                            </Button>
                        </div>
                    </header>

                    {/* LUXURY LINKS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#d4af37]/20 border border-[#d4af37]/20 mb-24">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                className="bg-[#0a0a0a] p-8 text-center hover:bg-[#0f0f0f] transition-colors group relative overflow-hidden"
                            >
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                <Gem className="w-6 h-6 mx-auto mb-4 text-[#777] group-hover:text-[#d4af37] transition-colors" />
                                <span className="text-[#e5e5e5] text-lg tracking-widest uppercase font-light group-hover:text-white transition-colors">
                                    {link.title}
                                </span>
                            </a>
                        ))}
                    </div>

                    {/* WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <section className="mb-24">
                            <div className="flex items-center gap-4 mb-10 justify-center">
                                <div className="h-px bg-[#d4af37]/30 flex-1" />
                                <h2 className="text-[#d4af37] text-sm uppercase tracking-[0.3em]">Curated Collection</h2>
                                <div className="h-px bg-[#d4af37]/30 flex-1" />
                            </div>
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                themeName="velvetnoir"
                            />
                        </section>
                    )}

                    <footer className="text-center border-t border-[#d4af37]/10 py-12">
                        <Diamond className="w-6 h-6 text-[#d4af37] mx-auto mb-6" />
                        <div className="text-[#666] text-xs tracking-widest uppercase mb-4">
                            Designed by Twinly Velvet
                        </div>
                        <Branding />
                    </footer>
                </div>

                {/* CHAT FAB */}
                <div className="fixed bottom-8 right-8 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all duration-300 ${
                            isChatOpen
                                ? 'bg-[#0f0f0f] border-2 border-[#d4af37] text-[#d4af37] rotate-90'
                                : 'bg-[#d4af37] text-black hover:scale-105'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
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
                        md:bottom-28 md:right-8 md:left-auto md:w-[400px] md:h-[600px] md:rounded-sm
                        bg-[#0f0f0f] border border-[#d4af37]/30
                        shadow-[0_0_60px_rgba(0,0,0,0.8),0_0_20px_rgba(212,175,55,0.05)]
                    ">
                        {/* Header — flex-shrink-0 */}
                        <div className="flex-shrink-0 bg-[#0a0a0a] px-5 py-4 border-b border-[#d4af37]/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8 border border-[#d4af37]">
                                    <AvatarFallback className="bg-black text-[#d4af37] text-xs">AI</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-[#d4af37] text-sm uppercase tracking-widest leading-none">Concierge</p>
                                    <p className="text-[#d4af37]/40 text-[10px] tracking-wider mt-0.5">Online</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsChatOpen(false)}
                                className="w-8 h-8 border border-[#d4af37]/20 flex items-center justify-center text-[#d4af37]/40 hover:text-[#d4af37] hover:border-[#d4af37]/50 transition-all rounded-sm"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        {/* Chat Body — flex-1 min-h-0 */}
                        <div className="flex-1 min-h-0 velvetnoir-chat-body">
                            <WidgetThemeProvider themeName="velvetnoir">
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
