"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import {
    ArrowRight, MoveUpRight, Sparkles, Hexagon, Menu, X, MessageSquare,
    Globe, ArrowDownRight, Music, Disc3, Pause, Play, LayoutGrid,
    ShoppingBag, Mic, ExternalLink, Instagram
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";

import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";
import { defaultWidgetSettings } from "@/lib/widget-types";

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
    spotifyConnected?: boolean;
    widgetSettings?: string | null;
    parsedWidgetSettings?: WidgetSettings;
    products?: Product[];
}

export function ZenithAbstract({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    // Çekmeceleri yöneten state geri getirildi: 'none' | 'chat' | 'widgets'
    const [activeDrawer, setActiveDrawer] = useState<'none' | 'chat' | 'widgets'>('none');
    const [scrolled, setScrolled] = useState(0);

    const widgetSettings: WidgetSettings = profile.widgetSettings
        ? { ...defaultWidgetSettings, ...JSON.parse(profile.widgetSettings) }
        : defaultWidgetSettings;

    const profileUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/${profile.username}`
        : `https://example.com/${profile.username}`;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleDrawer = (drawer: 'chat' | 'widgets') => {
        setActiveDrawer(prev => prev === drawer ? 'none' : drawer);
    };

    return (
        <SessionProvider>
            {/* STYLES */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,900;1,400;1,900&family=Inter:wght@200;400;500;600&display=swap');

                .font-serif-display { font-family: 'Playfair Display', serif; }
                .font-sans-clean { font-family: 'Inter', sans-serif; }

                .bg-noise {
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.04'/%3E%3C/svg%3E");
                }

                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 20s linear infinite;
                }
                
                /* Glassmorphism for Widgets */
                .zenith-card {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(0, 0, 0, 0.05);
                    transition: all 0.3s ease;
                }
                .dark .zenith-card {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
                .scrollbar-hide::-webkit-scrollbar { display: none; }
            `}} />

            <div suppressHydrationWarning className="min-h-screen w-full bg-[#F2F0EB] dark:bg-[#050505] text-[#1a1a1a] dark:text-[#F2F0EB] font-sans-clean selection:bg-[#FF3300] selection:text-white transition-colors duration-500 overflow-x-clip">

                <div className="fixed inset-0 bg-noise pointer-events-none z-0 opacity-60 mix-blend-multiply dark:mix-blend-overlay" />

             

                <main className="relative z-10 pt-20">
                    {/* --- HERO SECTION --- */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[85vh]">

                        {/* Left: Identity */}
                        <div className="lg:col-span-7 p-6 md:p-16 flex flex-col justify-center relative border-b lg:border-b-0 lg:border-r border-black/5 dark:border-white/5">
                            <div className="absolute top-1/4 right-1/4 w-48 h-48 md:w-96 md:h-96 bg-[#FF3300] rounded-full blur-[120px] opacity-10 dark:opacity-20 pointer-events-none" />

                            <div className="relative">
                                <p className="text-xs md:text-sm uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
                                    <Globe className="w-3 h-3" /> Based in Worldwide
                                </p>

                                <h1 className="font-serif-display text-6xl md:text-8xl lg:text-9xl font-black leading-[0.85] tracking-tighter mb-8 text-black dark:text-white">
                                    {profile.name.split(' ')[0]} <br />
                                    <span className="italic font-light text-[#FF3300]">
                                        {profile.name.split(' ').slice(1).join(' ')}
                                    </span>
                                </h1>

                                <div className="flex flex-col md:flex-row md:items-end gap-6 md:gap-12">
                                    <div className="relative group cursor-pointer w-fit">
                                        <div className="absolute -inset-2 border border-black/10 dark:border-white/10 rounded-full group-hover:scale-110 transition-transform duration-500" />
                                        <Avatar className="w-20 h-20 md:w-28 md:h-28 rounded-full grayscale group-hover:grayscale-0 transition-all duration-500">
                                            <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                            <AvatarFallback className="text-3xl font-serif-display italic">
                                                {profile.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                    </div>

                                    <div className="max-w-md pb-2">
                                        <div className="h-[1px] w-12 bg-[#FF3300] mb-4" />
                                        <p className="text-lg md:text-xl font-medium leading-tight">
                                            {profile.headline || "Digital Craftsman & Creative Developer designing the future."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Content Stream (Sadece Linkler ve Biyografi) */}
                        <div className="lg:col-span-5 flex flex-col">

                            <div className="bg-[#FF3300] text-white overflow-hidden py-3 border-y border-black/10 dark:border-white/10 select-none">
                                <div className="animate-marquee whitespace-nowrap flex gap-8 items-center text-sm font-bold uppercase tracking-widest">
                                    {profile.skills.map((skill, i) => <span key={i}>{skill}</span>)}
                                    <span>•</span>
                                    {profile.skills.map((skill, i) => <span key={`d-${i}`}>{skill}</span>)}
                                </div>
                            </div>

                            {profile.bio && (
                                <div className="p-8 md:p-12 border-b border-black/5 dark:border-white/5">
                                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4 block">01 — The Narrative</span>
                                    <p className="font-serif-display text-xl md:text-2xl leading-relaxed text-o-zinc-600 dark:text-o-zinc-300">
                                        {profile.bio}
                                    </p>
                                </div>
                            )}

                            <div>
                                <div className="p-8 pb-2">
                                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">02 — Selected Links</span>
                                </div>
                                <div className="flex flex-col">
                                    {profile.links.map((link, index) => (
                                        <a
                                            key={index}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center justify-between px-8 py-6 border-t border-black/5 dark:border-white/5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors duration-300 cursor-none sm:cursor-pointer"
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className="text-xs font-mono opacity-30 group-hover:text-[#FF3300]">
                                                    (0{index + 1})
                                                </span>
                                                <span className="text-lg md:text-2xl font-serif-display italic font-bold">
                                                    {link.title}
                                                </span>
                                            </div>
                                            <ArrowDownRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#FF3300]" />
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="p-8 md:p-12 border-t border-black/5 dark:border-white/5 mb-32 lg:mb-0">
                                <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-6 block">03 — Capabilities</span>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill, i) => (
                                        <span key={i} className="px-3 py-1.5 border border-black/10 dark:border-white/10 rounded-full text-xs uppercase tracking-wide hover:bg-[#FF3300] hover:text-white hover:border-[#FF3300] transition-colors cursor-default">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>
                </main>

                {/* --- FLOATING ACTION BUTTONS (MEDIA HUB & CHAT) --- */}
                <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-4 items-center">

                    {/* Media Hub Toggle */}
                    <div className="relative group">
                        <Button
                            onClick={() => toggleDrawer('widgets')}
                            className={`h-12 w-12 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center border ${activeDrawer === 'widgets'
                                ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                                : 'bg-white text-black border-black/10 hover:border-[#FF3300] dark:bg-[#111] dark:text-white dark:border-white/10'
                                }`}
                        >
                            {activeDrawer === 'widgets' ? <X className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
                        </Button>
                        {activeDrawer !== 'widgets' && (
                            <span className="absolute right-14 top-1/2 -translate-y-1/2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                Media Hub
                            </span>
                        )}
                    </div>

                    {/* Chat Toggle */}
                    <Button
                        onClick={() => toggleDrawer('chat')}
                        className={`h-14 w-14 md:h-16 md:w-16 rounded-full shadow-2xl transition-all duration-500 flex items-center justify-center ${activeDrawer === 'chat'
                            ? 'bg-black text-white rotate-90 dark:bg-white dark:text-black'
                            : 'bg-[#FF3300] text-white hover:scale-110 hover:bg-[#cc2900]'
                            }`}
                    >
                        {activeDrawer === 'chat' ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                    </Button>
                </div>

                {/* --- DRAWER SYSTEM --- */}
                {activeDrawer !== 'none' && (
                    <div className="fixed inset-0 z-40 flex justify-end">
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
                            onClick={() => setActiveDrawer('none')}
                        />

                        {/* --- WIDGETS DRAWER (MEDIA HUB) --- */}
                        {activeDrawer === 'widgets' && (
                            <div className="relative z-50 w-full md:w-[500px] h-full bg-[#FDFCFB]/80 dark:bg-[#080808]/90 backdrop-blur-3xl border-l border-black/[0.08] dark:border-white/[0.08] shadow-[-20px_0_50px_rgba(0,0,0,0.1)] animate-in slide-in-from-right duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] flex flex-col">

                                {/* Header: Floating Style */}
                                <div className="h-20 flex items-center justify-between px-8 sticky top-0 z-20 transition-all">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-[#FF3300] rounded-full shadow-[0_0_10px_#FF3300]" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-black/40 dark:text-white/40">Studio</span>
                                        </div>
                                        <h2 className="text-xl font-serif-display italic font-medium">Media Hub</h2>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setActiveDrawer('none')}
                                        className="rounded-full bg-black/5 dark:bg-white/5 hover:rotate-90 transition-transform duration-300"
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-8 pt-2 space-y-10 scrollbar-hide bg-noise">
                                    {/* DYNAMIC WIDGETS */}
                                    {profile.parsedWidgetSettings && (
                                        <WidgetRenderer
                                            settings={profile.parsedWidgetSettings}
                                            products={profile.products || []}
                                            username={profile.username}
                                            spacing="lg"
                                            themeName="zenithabstract"
                                        />
                                    )}
                                </div>
                            </div>
                        )}

                      {/* --- CHAT DRAWER --- */}
{activeDrawer === 'chat' && (
    <div className="relative z-50 w-full md:w-[400px] h-full bg-[#F2F0EB] dark:bg-[#050505] border-l border-black/5 dark:border-white/5 shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
        {/* Header - Sabit Yükseklik */}
        <div className="shrink-0 h-16 border-b border-black/5 dark:border-white/5 flex items-center justify-between px-6 bg-white/50 dark:bg-black/50 backdrop-blur-md">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#FF3300] rounded-full animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-widest">Live Concierge</span>
            </div>
            <span className="text-[10px] opacity-40">AI-POWERED</span>
        </div>

        {/* Chat Alanı - flex-1, flex-col ve min-h-0 çok önemli */}
        <div className="flex-1 w-full relative flex flex-col min-h-0 bg-white dark:bg-[#0a0a0a]">
            <WidgetThemeProvider themeName="zenithabstract">
                <ChatInterface
                    username={profile.username}
                    userName={profile.name}
                    avatarUrl={profile.avatarUrl || undefined}
                    onBookingIntent={() => setShowBooking(true)}
                    transparent={true}
                />
            </WidgetThemeProvider>
        </div>

        {/* Footer Butonu - Sabit Yükseklik */}
        <div className="shrink-0 p-4 border-t border-black/5 dark:border-white/5 bg-[#FAFAFA] dark:bg-[#161616]">
            <Button
                onClick={() => setShowBooking(true)}
                className="w-full bg-black dark:bg-white text-white dark:text-black hover:opacity-90 rounded-lg h-12 text-xs font-bold uppercase tracking-widest"
            >
                Book a Meeting
            </Button>
        </div>
    </div>
)}
                    </div>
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
