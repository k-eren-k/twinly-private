"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Terminal, Cpu, Database,
    Network, Code, Radio, Shield, Globe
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

export function TechMatrix({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <div className="min-h-screen bg-[#050505] text-[#00ff00] font-mono selection:bg-[#003300] selection:text-[#00ff00] overflow-x-hidden">

                {/* MATRIX RAIN BG */}
                <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
                </div>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
                    .blink { animation: blink 1s step-end infinite; }
                    .terminal-shadow { box-shadow: 0 0 10px rgba(0,255,0,0.3); }
                    .scanline {
                        background: linear-gradient(
                            to bottom,
                            rgba(255,255,255,0),
                            rgba(255,255,255,0) 50%,
                            rgba(0,0,0,0.1) 50%,
                            rgba(0,0,0,0.1)
                        );
                        background-size: 100% 4px;
                    }

                    /* ───────────────────────────────────────────
                       CHAT PANEL — layout fix
                       mesaj alanı scroll, input altta sabit
                    ─────────────────────────────────────────── */
                    .techmatrix-chat-body {
                        display: flex;
                        flex-direction: column;
                        height: 100%;
                        min-height: 0;
                    }
                    .techmatrix-chat-body > div {
                        display: flex !important;
                        flex-direction: column !important;
                        height: 100% !important;
                        min-height: 0 !important;
                    }
                    .techmatrix-chat-body > div > div:first-child {
                        flex: 1 1 0% !important;
                        min-height: 0 !important;
                        overflow-y: auto !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    .techmatrix-chat-body > div > div:first-child::-webkit-scrollbar {
                        display: none !important;
                    }
                    .techmatrix-chat-body > div > div:last-child {
                        flex-shrink: 0 !important;
                        position: relative !important;
                    }
                `}} />

                <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">

                    {/* HEADER */}
                    <header className="border border-[#00ff00]/30 p-8 mb-12 bg-[#001100]/80 terminal-shadow relative">
                        <div className="absolute top-2 right-2 text-xs opacity-50">SYS.STATUS: ONLINE</div>

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <Avatar className="w-32 h-32 rounded-none border-2 border-[#00ff00]">
                                <AvatarImage src={profile.avatarUrl || ""} className="object-cover grayscale contrast-125" />
                                <AvatarFallback className="bg-black text-[#00ff00] rounded-none text-2xl font-bold">
                                    {profile.name.slice(0, 2)}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 space-y-4">
                                <div>
                                    <h1 className="text-3xl md:text-5xl font-bold mb-2">
                                        <span className="opacity-50 mr-2">{'>'}</span>{profile.name}
                                        <span className="blink">_</span>
                                    </h1>
                                    <p className="text-[#00cc00]">//{profile.headline}</p>
                                </div>
                                <div className="text-sm opacity-80 leading-relaxed border-l-2 border-[#00ff00]/30 pl-4 py-2">
                                    {profile.bio}
                                </div>
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {profile.skills.map((skill, i) => (
                                        <div key={i} className="text-xs border border-[#00ff00]/50 px-2 py-1 bg-[#00ff00]/10">
                                            [{skill}]
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8 pt-4 border-t border-[#00ff00]/20">
                            <Button
                                onClick={() => setShowBooking(true)}
                                className="bg-[#00ff00] text-black hover:bg-[#00cc00] rounded-none font-bold"
                            >
                                <Terminal className="w-4 h-4 mr-2" />
                                EXECUTE_BOOKING.EXE
                            </Button>
                            <Button
                                onClick={() => setIsChatOpen(true)}
                                variant="outline"
                                className="border-[#00ff00] text-[#00ff00] hover:bg-[#00ff00]/10 rounded-none bg-black"
                            >
                                <Radio className="w-4 h-4 mr-2" />
                                ESTABLISH_COMMS
                            </Button>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                        {/* LEFT COL */}
                        <aside className="lg:col-span-4 space-y-8">
                            <div className="border border-[#00ff00]/30 bg-black p-1">
                                <div className="bg-[#001100] p-4 text-center border-b border-[#00ff00]/30 mb-1">
                                    External_Links
                                </div>
                                <div className="space-y-1 p-2">
                                    {profile.links.map((link, i) => (
                                        <a
                                            key={i}
                                            href={link.url}
                                            target="_blank"
                                            className="block p-3 border border-[#00ff00]/20 hover:bg-[#00ff00]/10 hover:border-[#00ff00] transition-all flex items-center justify-between group"
                                        >
                                            <span>{link.title}</span>
                                            <Globe className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="p-4 border border-[#00ff00]/20 text-xs space-y-2 opacity-70">
                                <div className="flex justify-between"><span>UPTIME:</span><span>99.99%</span></div>
                                <div className="flex justify-between"><span>LATENCY:</span><span>12ms</span></div>
                                <div className="flex justify-between"><span>ENCRYPTION:</span><span>AES-256</span></div>
                            </div>
                        </aside>

                        {/* RIGHT COL */}
                        <div className="lg:col-span-8 space-y-12">
                            {profile.parsedWidgetSettings && (
                                <section>
                                    <div className="flex items-center gap-2 mb-4 text-[#00ff00] border-b border-[#00ff00]/30 pb-2">
                                        <Database className="w-5 h-5" />
                                        <h2 className="font-bold">Module_Registry</h2>
                                    </div>
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        themeName="techmatrix"
                                    />
                                </section>
                            )}
                        </div>
                    </div>

                    <footer className="mt-20 border-t border-[#00ff00]/20 pt-8 text-center text-xs opacity-50">
                        <Branding />
                    </footer>
                </div>

                {/* CHAT FAB */}
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={`w-14 h-14 border flex items-center justify-center transition-all ${
                            isChatOpen
                                ? 'bg-[#00ff00] border-[#00ff00] text-black'
                                : 'bg-black border-[#00ff00] text-[#00ff00] shadow-[0_0_15px_rgba(0,255,0,0.3)] hover:bg-[#00ff00] hover:text-black'
                        }`}
                    >
                        {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </button>
                </div>

                {/* ═══════════════════════════════════════════
                    CHAT PANEL
                    Mobil  : bottom-0, full width, h-[78vh]
                    Desktop: bottom-24, right-6, 400×600px
                    Yapı   : header (sabit) + chat body (esnek)
                ═══════════════════════════════════════════ */}
                {isChatOpen && (
                    <div className="fixed z-40 flex flex-col overflow-hidden
                        bottom-0 left-0 right-0 h-[78vh]
                        md:bottom-24 md:right-6 md:left-auto md:w-[400px] md:h-[600px]
                        bg-black border border-[#00ff00]
                        shadow-[0_0_30px_rgba(0,255,0,0.2)]
                    ">
                        {/* Header — flex-shrink-0 */}
                        <div className="flex-shrink-0 bg-[#001100] px-4 py-3 border-b border-[#00ff00]/30 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full bg-[#00ff00] opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00ff00]" />
                                </div>
                                <span className="text-[#00ff00] text-xs font-bold uppercase tracking-widest">
                                    AI_NET_ACTIVE
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Shield className="w-4 h-4 text-[#00ff00] opacity-60" />
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-7 h-7 border border-[#00ff00]/30 flex items-center justify-center text-[#00ff00]/50 hover:text-[#00ff00] hover:border-[#00ff00] transition-all"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Chat Body — flex-1 min-h-0 */}
                        <div className="flex-1 min-h-0 techmatrix-chat-body">
                            <WidgetThemeProvider themeName="techmatrix">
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
