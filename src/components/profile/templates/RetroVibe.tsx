"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, CassetteTape, Radio,
    Zap, Music, Tv, PlayCircle, Star
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function RetroVibe({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const knowledgeBlocks = profile.knowledgeBlocks || [];

    return (
        <SessionProvider>
            <div className="min-h-screen bg-[#2d1b69] text-white font-sans overflow-x-hidden selection:bg-[#ff00ff] selection:text-white">

                {/* --- SYNTHWAVE SUN & GRID --- */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute bottom-0 w-full h-[50vh] bg-[linear-gradient(transparent_0%,#ff00ff_2%,transparent_3%)] bg-[size:100%_40px] [perspective:500px] [transform-style:preserve-3d] opacity-30" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2d1b69] via-transparent to-transparent" />
                    <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-gradient-to-b from-[#ff00ff] to-[#ff9900] blur-xl opacity-60" />
                </div>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    @import url('https://fonts.googleapis.com/css2?family=Righteous&family=Work+Sans:wght@400;600&display=swap');
                    .font-retro-heading { font-family: 'Righteous', cursive; }
                    .text-gradient {
                        background: linear-gradient(to bottom, #00ffff, #ff00ff);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                    }
                    .neon-box {
                        box-shadow: 0 0 10px #ff00ff, inset 0 0 10px #ff00ff;
                        background: rgba(45, 27, 105, 0.8);
                        backdrop-filter: blur(5px);
                    }
                    .neon-box-cyan {
                        box-shadow: 0 0 10px #00ffff, inset 0 0 5px #00ffff;
                        background: rgba(45, 27, 105, 0.8);
                    }
                `}} />

                <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">

                    {/* --- CRT HEADER --- */}
                    <header className="neon-box border-2 border-[#ff00ff] p-8 mb-16 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />

                        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 animate-spin blur-lg opacity-70" />
                                <Avatar className="w-36 h-36 border-4 border-white relative z-10">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                    <AvatarFallback className="bg-[#2d1b69] text-[#ff00ff] text-3xl font-retro-heading">
                                        {profile.name.slice(0, 2)}
                                    </AvatarFallback>
                                </Avatar>
                            </div>

                            <div className="text-center md:text-left">
                                <h1 className="text-5xl md:text-6xl font-retro-heading mb-2 text-gradient drop-shadow-[2px_2px_0_rgba(255,0,255,0.5)]">
                                    {profile.name}
                                </h1>
                                <p className="text-xl text-cyan-300 font-medium mb-4 flex items-center justify-center md:justify-start gap-2">
                                    <CassetteTape className="w-5 h-5" />
                                    {profile.headline}
                                </p>

                                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                    <Button
                                        onClick={() => setShowBooking(true)}
                                        className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold border-b-4 border-cyan-700 active:border-b-0 active:translate-y-1 transition-all rounded-lg"
                                    >
                                        <Zap className="w-4 h-4 mr-2" />
                                        Let's Jam
                                    </Button>
                                    <Button
                                        onClick={() => setIsChatOpen(true)}
                                        variant="outline"
                                        className="border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-white rounded-lg"
                                    >
                                        Connect
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* --- VHS LINKS --- */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-16">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                className="neon-box-cyan border border-cyan-400 p-4 rounded-lg flex items-center justify-between hover:scale-105 transition-transform group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="bg-cyan-900/50 p-2 rounded text-cyan-400">
                                        <Tv className="w-5 h-5" />
                                    </div>
                                    <span className="font-bold text-cyan-100 uppercase tracking-wider text-sm outline-none">
                                        {link.title}
                                    </span>
                                </div>
                                <PlayCircle className="w-5 h-5 text-cyan-400 opacity-60 group-hover:opacity-100 group-hover:text-white" />
                            </a>
                        ))}
                    </div>

                    {/* --- MIXTAPE (Widgets) --- */}
                    {profile.parsedWidgetSettings && (
                        <section className="mb-16">
                            <div className="flex items-center gap-4 mb-6">
                                <Radio className="w-8 h-8 text-[#ff00ff]" />
                                <h2 className="text-3xl font-retro-heading text-white bg-clip-text text-transparent bg-gradient-to-r from-[#ff00ff] to-[#ff9900]">
                                    Digital Collection
                                </h2>
                            </div>
                            <div className="p-1 rounded-xl bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-500">
                                <div className="bg-[#1a0b36] p-6 rounded-lg">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        themeName="retrovibe"
                                    />
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Retro Zine section removed */}

                    <footer className="text-center py-8">
                        <Branding className="mx-auto grayscale-0 brightness-125" />
                        <p className="mt-4 text-xs text-[#ff00ff] animate-pulse">
                            PRESS START TO CONTINUE
                        </p>
                    </footer>

                </div>

                {/* --- CHAT --- */}
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className="w-16 h-16 rounded-full bg-gradient-to-br from-[#ff00ff] to-[#00ffff] text-white shadow-[0_0_20px_#ff00ff] flex items-center justify-center hover:scale-110 transition-transform"
                    >
                        {isChatOpen ? <X className="w-7 h-7" /> : <MessageSquare className="w-7 h-7" />}
                    </button>
                </div>

                {isChatOpen && (
                    <div className="fixed bottom-24 right-6 w-full md:w-[400px] h-[600px] bg-[#1a0b36] border-2 border-[#ff00ff] shadow-[0_0_50px_rgba(255,0,255,0.4)] rounded-xl overflow-hidden z-40 flex flex-col">
                        <div className="bg-gradient-to-r from-[#ff00ff] to-[#2d1b69] p-3 flex justify-between items-center">
                            <span className="text-white font-bold font-retro-heading uppercase">
                                Rad Assistant
                            </span>
                            <Music className="w-4 h-4 text-white animate-bounce" />
                        </div>
                        <div className="flex-1 overflow-hidden relative">
                            <WidgetThemeProvider themeName="retrovibe">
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
