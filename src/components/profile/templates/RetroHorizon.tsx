"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { ArrowRight, MessageSquare, X, Sun, Disc, Zap, Headphones, Laptop, Radio } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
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

export function RetroHorizon({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Teko:wght@300;400;500;600;700&display=swap');

                .font-arcade { font-family: 'Press Start 2P', cursive; }
                .font-retro { font-family: 'Teko', sans-serif; }

                /* GRID FLOOR ANIMATION */
                .perspective-grid {
                    position: absolute;
                    width: 200%;
                    height: 100%;
                    left: -50%;
                    bottom: 0;
                    background: 
                        linear-gradient(transparent 0%, #ff0 2%, transparent 2%),
                        linear-gradient(90deg, transparent 0%, #ff0 2%, transparent 2%);
                    background-size: 80px 80px;
                    transform: perspective(300px) rotateX(70deg) translateY(0);
                    animation: grid-scroll 4s linear infinite;
                    opacity: 0.3;
                    box-shadow: 0 0 40px #ff0;
                    mask-image: linear-gradient(to top, black 40%, transparent 100%);
                }

                @keyframes grid-scroll {
                    0% { background-position: 0 0; }
                    100% { background-position: 0 80px; }
                }

                /* SUNSET */
                .retro-sun {
                    width: 300px;
                    height: 300px;
                    border-radius: 50%;
                    background: linear-gradient(to bottom, #f0f, #ff0);
                    position: fixed;
                    bottom: 20%;
                    left: 50%;
                    transform: translateX(-50%);
                    box-shadow: 0 0 80px #f0f;
                    mask-image: linear-gradient(to bottom, black 0%, black 50%, transparent 55%, black 60%, transparent 65%, black 70%, transparent 75%, black 80%, transparent 85%, black 90%, transparent 95%, black 100%);
                    z-index: 0;
                }

                .chrome-text {
                    background: linear-gradient(to bottom, #0ff 0%, #fff 50%, #f0f 51%, #ff0 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    text-shadow: 0 4px 10px rgba(0,0,0,0.5);
                    position: relative;
                }
                .chrome-text::after {
                    content: attr(data-text);
                    position: absolute;
                    left: 0;
                    top: 0;
                    z-index: -1;
                    background: none;
                    -webkit-text-fill-color: transparent;
                    -webkit-text-stroke: 2px rgba(255,255,255,0.2);
                }

                .retro-card {
                    background: rgba(10, 0, 20, 0.8);
                    border: 2px solid #f0f;
                    box-shadow: 0 0 10px #f0f, inset 0 0 10px #f0f;
                    transition: all 0.2s ease;
                }
                .retro-card:hover {
                    background: #f0f;
                    color: black;
                    box-shadow: 0 0 30px #f0f;
                    transform: skewX(-5deg) scale(1.05);
                }

                .crt-scanlines {
                    background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%);
                    background-size: 100% 4px;
                    pointer-events: none;
                    position: fixed;
                    inset: 0;
                    z-index: 999;
                    opacity: 0.15;
                }
            `}} />

            <div suppressHydrationWarning className="min-h-screen w-full bg-[#120024] text-[#ff0] font-retro uppercase selection:bg-[#f0f] selection:text-white overflow-x-clip relative">

                {/* --- BACKGROUND FX --- */}
                <div className="crt-scanlines" />
                <div className="retro-sun" />
                <div className="fixed bottom-0 w-full h-[50vh] overflow-hidden z-0 pointer-events-none">
                    <div className="perspective-grid" />
                </div>

                {/* Stars */}
                <div className="fixed inset-0 z-0 pointer-events-none opacity-50 bg-[url('/noise.svg')] bg-blend-overlay" />

                {/* --- HEADER --- */}
                <header className="fixed top-0 w-full z-50 p-4 flex justify-between items-center bg-black/50 backdrop-blur border-b border-[#f0f]/50">
                    <div className="flex items-center gap-2 text-2xl font-bold tracking-widest text-[#0ff] drop-shadow-[0_0_5px_#0ff]">
                        <Disc className="w-6 h-6 animate-spin-slow" />
                        SYNTH_WAVE
                    </div>
                </header>

                {/* --- MAIN CONTENT --- */}
                <main className="relative z-10 pt-32 pb-24 px-4 max-w-5xl mx-auto flex flex-col gap-12">

                    {/* IDENTITY HERO */}
                    <div className="flex flex-col items-center text-center">
                        <div className="relative mb-6">
                            <div className="absolute inset-0 bg-[#f0f] rounded-full blur-xl animate-pulse" />
                            <Avatar className="w-48 h-48 border-4 border-[#fff] rounded-full relative z-10">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="bg-black text-[#f0f] font-arcade text-3xl">P1</AvatarFallback>
                            </Avatar>
                        </div>

                        <h1 className="text-8xl md:text-9xl font-bold tracking-tighter mb-2 chrome-text" data-text={profile.name}>
                            {profile.name}
                        </h1>
                        <div className="bg-[#f0f] text-black px-4 py-1 text-2xl font-bold -skew-x-12 transform hover:skew-x-0 transition-transform">
                            @{profile.username}
                        </div>

                        {profile.headline && (
                            <p className="mt-8 text-2xl text-[#0ff] tracking-widest drop-shadow-[0_0_5px_rgba(0,255,255,0.8)] max-w-2xl">
                                {profile.headline}
                            </p>
                        )}

                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            {profile.skills.map((skill, i) => (
                                <span key={i} className="border border-[#ff0] text-[#ff0] px-4 py-1 text-xl hover:bg-[#ff0] hover:text-black transition-colors cursor-default">
                                    ★ {skill}
                                </span>
                            ))}
                        </div>
                    </div>


                    {/* ACTION BUTTON */}
                    <div className="flex justify-center">
                        <Button
                            onClick={() => setShowBooking(true)}
                            className="bg-gradient-to-r from-[#0ff] to-[#f0f] text-white font-arcade text-xs border-2 border-white hover:scale-110 transition-transform px-8 py-6 shadow-[0_0_20px_#f0f]"
                        >
                            PRESS START
                        </Button>
                    </div>

                    {/* LINKS LIST */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                        {profile.links.map((link, i) => (
                            <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="retro-card p-6 flex items-center gap-6 group"
                            >
                                <div className="text-4xl font-bold text-[#0ff] group-hover:text-black">
                                    {(i + 1)}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-3xl font-bold text-white group-hover:text-black leading-none mb-1">
                                        {link.title}
                                    </h3>
                                    <div className="h-1 w-full bg-[#0ff] group-hover:bg-black" />
                                </div>
                                <ArrowRight className="w-8 h-8 text-[#f0f] group-hover:text-black" />
                            </a>
                        ))}
                    </div>

                    {/* BIO BOX */}
                    {profile.bio && (
                        <div className="bg-black/80 border-2 border-[#0ff] p-6 text-xl text-[#0ff] tracking-wide relative">
                            <div className="absolute -top-3 left-4 bg-[#120024] px-2 text-[#0ff] text-sm">README.TXT</div>
                            <p className="font-sans normal-case opacity-90 leading-relaxed font-bold">
                                {profile.bio}
                            </p>
                        </div>
                    )}

                    {/* DYNAMIC WIDGETS */}
                    {profile.parsedWidgetSettings && (
                        <div className="flex justify-center mt-12 mb-12">
                            <WidgetRenderer
                                settings={profile.parsedWidgetSettings}
                                products={profile.products || []}
                                username={profile.username}
                                spacing="lg"
                                themeName="retrohorizon"
                            />
                        </div>
                    )}
                </main>

                {/* --- CHAT FAB --- */}
                <div className="fixed bottom-8 right-8 z-[1000]">
                    <Button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-16 h-16 bg-[#120024] border-2 border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-black hover:shadow-[0_0_30px_#f0f] transition-all rounded-none ${isChatOpen ? 'rotate-180 bg-[#f0f] text-black' : ''}`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {isChatOpen && (
                    <div className="fixed bottom-28 right-8 z-[1000] w-[350px] h-[500px] bg-[#050510] border-2 border-[#0ff] shadow-[0_0_20px_#0ff] flex flex-col">
                        <div className="bg-[#0ff] text-black p-2 font-arcade text-xs flex justify-between items-center">
                            <span>CHAT_BOT.EXE</span>
                            <div className="flex gap-1">
                                <div className="w-3 h-3 bg-black" />
                                <div className="w-3 h-3 bg-black" />
                            </div>
                        </div>
                        <div className="flex-1 overflow-hidden relative font-sans normal-case">
                            <WidgetThemeProvider themeName="retrohorizon">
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

                {/* Integrated Branding */}
                <Branding left className="bottom-6" />
            </div>
        </SessionProvider>
    );
}

