"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { Github, Music, ExternalLink, Share2, ArrowRight, Zap, ArrowUpRight } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link { title: string; url: string; icon?: string; }

interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

export function SwissPlatinum({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{ __html: `
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@1,400&display=swap');

                .sp-sans   { font-family: 'Inter', sans-serif; }
                .sp-serif  { font-family: 'Playfair Display', serif; font-style: italic; }

                @keyframes sp-reveal {
                    from { transform: translateY(20px); opacity: 0; }
                    to   { transform: translateY(0);    opacity: 1; }
                }
                .sp-animate { animation: sp-reveal 0.8s cubic-bezier(0.16,1,0.3,1) forwards; opacity: 0; }

                /* ── CHAT LAYOUT FIX ──────────────────────────
                   glass-panel içindeki ChatInterface'in
                   mesajları scroll etmesi, input altta sabit
                ────────────────────────────────────────────── */
                .sp-chat-body { display:flex; flex-direction:column; height:100%; min-height:0; }
                .sp-chat-body > div { display:flex !important; flex-direction:column !important; height:100% !important; min-height:0 !important; }
                .sp-chat-body > div > div:first-child { flex:1 1 0% !important; min-height:0 !important; overflow-y:auto !important; scrollbar-width:none !important; }
                .sp-chat-body > div > div:first-child::-webkit-scrollbar { display:none; }
                .sp-chat-body > div > div:last-child { flex-shrink:0 !important; }
            `}} />

            {/*
                HATA 1: h-screen + overflow-hidden → sol kolon scroll etmiyordu.
                Düzeltme: sol kolon kendi içinde overflow-y-auto.
                HATA 2: ThemeToggle import'u vardı ama component silinmişti →  kaldırıldı.
                HATA 3: Branding'e `left` prop'u yoktu → className ile pozisyon verildi.
                HATA 4: Chat paneli flex-1 olmasına rağmen ChatInterface içi scroll etmiyordu
                        → sp-chat-body wrapper + CSS override eklendi.
                HATA 5: `overflow-clip` Tailwind'de desteklenmez → `overflow-hidden` yapıldı.
                HATA 6: suppressHydrationWarning gereksizdi → kaldırıldı.
            */}
            <div className="min-h-screen w-full bg-[#f4f4f5] flex justify-center sp-sans px-0 md:px-12 lg:px-24">

                {/* MAIN CARD */}
                <div className="w-full max-w-[1800px] min-h-screen bg-white border-x border-o-zinc-200 shadow-[0_0_60px_-15px_rgba(0,0,0,0.1)] flex flex-col">

                    {/* TOP NAV */}
                    <header className="flex-shrink-0 h-16 w-full z-30 bg-white/90 backdrop-blur-md border-b border-o-zinc-100 flex items-center justify-between px-8 sticky top-0">
                        <span className="text-xs font-semibold tracking-widest uppercase text-o-zinc-400">Platinum Ed.</span>
                        <div className="text-sm font-medium tracking-tight text-o-zinc-900">{profile.name}</div>
                    </header>

                    {/* SPLIT LAYOUT */}
                    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

                        {/* ── LEFT — Profile (scrollable on mobile, sticky on desktop) ── */}
                        <aside className="
                            w-full lg:w-[45%] xl:w-[40%]
                            bg-white border-b lg:border-b-0 lg:border-r border-o-zinc-100
                            p-8 md:p-14
                            flex flex-col gap-10
                            overflow-y-auto
                            lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16
                        ">
                            {/* Avatar + Name */}
                            <div className={`space-y-6 ${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.05s' }}>
                                <Avatar className="w-20 h-20 ring-1 ring-o-zinc-200 p-0.5 bg-white">
                                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover rounded-full" />
                                    <AvatarFallback className="bg-o-zinc-100 text-o-zinc-500 font-medium">
                                        {profile.name ? profile.name.slice(0, 2).toUpperCase() : "SP"}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h1 className="text-4xl md:text-5xl font-light tracking-tight text-o-zinc-900 leading-tight">
                                        Hello, I'm <br />
                                        <span className="font-semibold">{profile.name?.split(' ')[0]}.</span>
                                    </h1>
                                    {profile.headline && (
                                        <p className="mt-3 text-lg text-o-zinc-500 sp-serif">{profile.headline}</p>
                                    )}
                                </div>
                            </div>

                            {/* Bio */}
                            {profile.bio && (
                                <div className={`border-l-2 border-o-zinc-200 pl-5 ${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.15s' }}>
                                    <p className="text-base leading-relaxed text-o-zinc-500 font-light max-w-md">{profile.bio}</p>
                                </div>
                            )}

                            {/* Links */}
                            {profile.links?.length > 0 && (
                                <div className={`${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.25s' }}>
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-o-zinc-400 mb-4">Selected Links</h3>
                                    <div className="space-y-1">
                                        {profile.links.map((link, i) => (
                                            <a key={i} href={link.url} target="_blank" rel="noreferrer"
                                                className="group flex items-center justify-between py-3.5 border-b border-o-zinc-100 hover:pl-3 transition-all duration-300">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-o-zinc-300 text-[10px] font-mono tabular-nums">{String(i+1).padStart(2,'0')}</span>
                                                    <span className="text-sm font-medium text-o-zinc-700 group-hover:text-black transition-colors">{link.title}</span>
                                                </div>
                                                <ArrowUpRight className="w-4 h-4 text-o-zinc-300 group-hover:text-o-zinc-800 transition-colors" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Widgets */}
                            {profile.parsedWidgetSettings && (
                                <div className={`${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="swissplatinum"
                                    />
                                </div>
                            )}

                            {/* Skills */}
                            {profile.skills?.length > 0 && (
                                <div className={`${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.35s' }}>
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-o-zinc-400 mb-4">Capabilities</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.skills.map((skill, i) => (
                                            <span key={i} className="px-3 py-1.5 bg-o-zinc-50 border border-o-zinc-100 text-o-zinc-500 text-[10px] font-medium uppercase tracking-wide rounded-full">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* CTA */}
                            <div className={`${mounted ? 'sp-animate' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    className="rounded-full bg-o-zinc-900 text-white hover:bg-o-zinc-700 px-8 h-12 text-sm font-medium tracking-wide w-full transition-all active:scale-95"
                                >
                                    Initiate Collaboration <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </div>

                            {/* Branding */}
                            <div className="mt-auto pt-6 border-t border-o-zinc-100">
                                <Branding className="opacity-50 hover:opacity-100 transition-opacity grayscale" />
                            </div>
                        </aside>

                        {/* ── RIGHT — Chat (full height, sticky) ── */}
                        <div className="flex-1 bg-o-zinc-50 relative flex flex-col min-h-[500px] lg:min-h-0 lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16 overflow-hidden">

                            {/* Decorative glow */}
                            <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-o-zinc-200 to-transparent rounded-full blur-[100px] opacity-30 pointer-events-none" />
                            <div className="absolute inset-0 bg-gradient-to-br from-o-zinc-100/50 to-o-zinc-200/50 pointer-events-none" />

                            {/* Chat glass panel */}
                            <div className="relative z-10 flex-1 min-h-0 flex flex-col p-6 lg:p-10">
                                <div className="flex-1 min-h-0 bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 overflow-hidden sp-chat-body">
                                    <WidgetThemeProvider themeName="swissplatinum">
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

                    </div>
                </div>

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
