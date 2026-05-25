"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Gamepad2, Trophy, Sword, Scroll,
    Map as MapIcon, Users, ExternalLink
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

export function PixelVerse({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const knowledgeBlocks = profile.knowledgeBlocks || [];

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap');
                
                .font-pixel { font-family: 'Press Start 2P', cursive; }
                .font-retro { font-family: 'VT323', monospace; }
                
                .pixel-border {
                    box-shadow: 
                        -4px 0 0 0 white,
                        4px 0 0 0 white,
                        0 -4px 0 0 white,
                        0 4px 0 0 white;
                    margin: 4px;
                }
                
                .pixel-btn {
                    box-shadow: inset -4px -4px 0px 0px rgba(0,0,0,0.5);
                }
                .pixel-btn:active {
                    box-shadow: inset 4px 4px 0px 0px rgba(0,0,0,0.5);
                    transform: translateY(2px);
                }

                .scanline {
                    background: linear-gradient(
                        to bottom,
                        rgba(255,255,255,0),
                        rgba(255,255,255,0) 50%,
                        rgba(0,0,0,0.2) 50%,
                        rgba(0,0,0,0.2)
                    );
                    background-size: 100% 4px;
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    pointer-events: none;
                    z-index: 40;
                }
            `}} />

            <div className="min-h-screen bg-[#2d3436] text-white font-retro relative overflow-x-hidden selection:bg-[#55efc4] selection:text-black">
                <div className="scanline" />

                {/* --- BACKGROUND ART --- */}
                <div className="fixed inset-0 z-0 bg-[#2d3436]">
                    <div className="absolute top-20 left-10 w-20 h-20 bg-[#0984e3] opacity-20" />
                    <div className="absolute top-24 left-14 w-20 h-20 bg-[#55efc4] opacity-20" />
                    <div className="absolute bottom-40 right-20 w-32 h-32 bg-[#ff7675] opacity-20 rounded-none transform rotate-45" />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">

                    {/* --- HEADER --- */}
                    <header className="bg-black/40 border-4 border-white p-8 mb-12 relative">
                        <div className="absolute -top-2 -left-2 w-4 h-4 bg-white" />
                        <div className="absolute -top-2 -right-2 w-4 h-4 bg-white" />
                        <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white" />
                        <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white" />

                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className="relative group">
                                <Avatar className="w-36 h-36 rounded-none border-4 border-white shadow-[8px_8px_0_0_rgba(0,0,0,0.5)]">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover pixelated" />
                                    <AvatarFallback className="rounded-none bg-[#6c5ce7] text-white font-pixel text-2xl">
                                        P1
                                    </AvatarFallback>
                                </Avatar>
                                <div className="absolute -bottom-4 -right-4 bg-[#00b894] px-3 py-1 text-xs font-pixel border-2 border-white text-black shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] animate-bounce">
                                    LVL 99
                                </div>
                            </div>

                            <div className="flex-1 text-center md:text-left">
                                <h1 className="font-pixel text-2xl md:text-4xl text-[#ffeaa7] mb-4 drop-shadow-[4px_4px_0_black] leading-relaxed">
                                    {profile.name}
                                </h1>
                                <div className="bg-black/50 p-4 border-2 border-white/20 mb-6">
                                    <p className="text-xl md:text-2xl text-[#dfe6e9]">
                                        <span className="text-[#00cec9] mr-2">root@server:~$</span>
                                        {profile.headline}
                                    </p>
                                </div>

                                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                    {profile.skills.map((skill, i) => (
                                        <div key={i} className="flex items-center gap-2 bg-[#d63031] text-white px-3 py-1 text-lg border-2 border-black shadow-[4px_4px_0_black]">
                                            <Sword className="w-4 h-4" />
                                            {skill}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* --- STATS BAR --- */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                className="bg-[#0984e3] p-4 border-4 border-white text-center hover:bg-[#74b9ff] transition-colors cursor-pointer group shadow-[4px_4px_0_black] active:translate-y-1 active:shadow-none"
                            >
                                <div className="flex justify-center mb-2 group-hover:scale-110 transition-transform">
                                    <ExternalLink className="w-8 h-8" />
                                </div>
                                <div className="font-pixel text-[10px] md:text-xs truncate text-white">
                                    {link.title}
                                </div>
                            </a>
                        ))}
                    </div>

                    <div className="flex flex-col lg:flex-row gap-12">

                        {/* --- LEFT COL (Widgets / Inventory) --- */}
                        <div className="w-full space-y-12">
                            {/* Bio Box */}
                            <section className="bg-[#fdcb6e] p-1 border-4 border-black box-border">
                                <div className="border-2 border-[#b79040] p-6 bg-[#fdcb6e] text-black">
                                    <h2 className="font-pixel text-lg mb-4 flex items-center gap-3">
                                        <Scroll className="w-6 h-6" />
                                        Quest Log (Bio)
                                    </h2>
                                    <p className="text-xl leading-relaxed font-bold">
                                        {profile.bio}
                                    </p>
                                </div>
                            </section>

                            {/* Widgets */}
                            {profile.parsedWidgetSettings && (
                                <section>
                                    <div className="bg-black text-[#55efc4] p-2 font-pixel text-xs mb-4 border-b-2 border-[#55efc4] inline-block">
                                        // INVENTORY_WIDGETS_LOADED
                                    </div>
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        themeName="pixelverse"
                                    />
                                </section>
                            )}
                        </div>

                        {/* Right column removed */}

                    </div>

                </div>

                {/* --- CHAT OVERLAY --- */}
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="w-16 h-16 bg-[#6c5ce7] border-4 border-white text-white flex items-center justify-center shadow-[6px_6px_0_0_black] hover:translate-y-1 hover:shadow-[2px_2px_0_0_black] transition-all"
                    >
                        {isChatOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
                    </button>
                </div>

                {isChatOpen && (
                    <div className="fixed bottom-28 right-6 w-full md:w-[400px] h-[550px] bg-[#2d3436] border-4 border-white z-40 shadow-[10px_10px_0_black] flex flex-col">
                        <div className="bg-[#6c5ce7] p-2 text-center text-white font-pixel text-xs border-b-4 border-white">
                            NPC_CHAT_V1.0
                        </div>
                        <div className="flex-1 overflow-hidden relative">
                            <WidgetThemeProvider themeName="pixelverse">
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
            </div>
        </SessionProvider>
    );
}
