"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { Github, Music, ExternalLink, Share2, MessageSquare, Zap, ArrowUpRight, Cpu } from "lucide-react";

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
    parsedWidgetSettings?: WidgetSettings;
    products?: Product[];
}

export function NeoBrutal({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);

    const getLinkIcon = (title: string) => {
        const lower = (title || '').toLowerCase();
        if (lower.includes('github')) return <Github className="w-6 h-6" />;
        if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-6 h-6" />;
        if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-6 h-6" />;
        return <ExternalLink className="w-6 h-6" />;
    };

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 15s linear infinite;
                }
                .bg-dots {
                    background-image: radial-gradient(#000 1px, transparent 1px);
                    background-size: 20px 20px;
                }
                .dark .bg-dots {
                    background-image: radial-gradient(#fff 1px, transparent 1px);
                }
                .shadow-hard {
                    box-shadow: 6px 6px 0px 0px rgba(0,0,0,1);
                }
                .dark .shadow-hard {
                    box-shadow: 6px 6px 0px 0px rgba(255,255,255,1);
                }
                .shadow-hard-hover:hover {
                    transform: translate(2px, 2px);
                    box-shadow: 2px 2px 0px 0px rgba(0,0,0,1);
                }
                .dark .shadow-hard-hover:hover {
                    box-shadow: 2px 2px 0px 0px rgba(255,255,255,1);
                }
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />

            {/* OPTİMİZASYON: h-screen yerine min-h-screen, overflow-hidden kaldırıldı */}
            <div suppressHydrationWarning className="min-h-screen w-full bg-[#f0f0f0] dark:bg-[#1a1a1a] font-sans transition-colors duration-300 overflow-x-hidden relative flex flex-col">

                {/* Background Pattern */}
                <div className="fixed inset-0 bg-dots opacity-[0.15] pointer-events-none z-0" />

                {/* Navbar */}
                <header className="shrink-0 w-full z-50 px-4 pt-4 relative">
                    <div className="max-w-[1400px] mx-auto bg-white dark:bg-black border-2 border-black dark:border-white shadow-hard flex justify-between items-center p-3 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1.5 px-2">
                                <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-black" />
                                <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-black" />
                                <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-black" />
                            </div>
                            <div className="h-6 w-[2px] bg-black dark:bg-white mx-1" />
                            <span className="font-black text-xl tracking-tight uppercase italic dark:text-white">
                                PORTFOLIO_OS <span className="text-[#ccff00] not-italic">V.26</span>
                            </span>
                        </div>
                        <ThemeToggle />
                    </div>
                </header>

                <main className="flex-1 w-full px-4 pt-8 pb-6 max-w-[1400px] mx-auto relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                        {/* --- LEFT COLUMN: IDENTITY & WIDGETS --- */}
                        <div className="lg:col-span-4 flex flex-col gap-8 lg:pr-4">

                            {/* 1. IDENTITY CARD */}
                            <div className="bg-white dark:bg-[#0c0c0c] border-4 border-black dark:border-white shadow-hard rounded-none relative overflow-hidden group shrink-0">
                                <div className="h-16 bg-[#ccff00] border-b-4 border-black relative overflow-hidden flex items-center">
                                    <div className="absolute inset-0 flex items-center whitespace-nowrap overflow-hidden">
                                        <div className="animate-marquee flex gap-8 text-3xl font-black uppercase text-black">
                                            <span>Frontend Developer</span>
                                            <span>★</span>
                                            <span>Available for work</span>
                                            <span>★</span>
                                            <span>Creative Coder</span>
                                            <span>★</span>
                                            <span>Available for work</span>
                                            <span>★</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 pt-12 relative">
                                    <div className="absolute -top-10 left-6">
                                        <div className="relative">
                                            <Avatar className="w-24 h-24 rounded-lg border-4 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                                <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                                <AvatarFallback className="text-3xl font-black">{profile.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="absolute -bottom-3 -right-3 bg-[#ff90e8] text-black text-xs font-black px-3 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transform -rotate-6">
                                                PRO
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <h1 className="text-5xl font-black uppercase tracking-tighter leading-[0.9] mb-1 dark:text-white">
                                            {profile.name}
                                        </h1>
                                        <p className="text-o-zinc-500 font-mono font-bold text-sm mb-6 bg-o-zinc-100 dark:bg-o-zinc-800 dark:text-o-zinc-300 inline-block px-2 py-1 rounded border border-black dark:border-o-zinc-600">
                                            @{profile.username}
                                        </p>

                                        <div className="p-4 bg-o-zinc-50 dark:bg-o-zinc-900 border-2 border-dashed border-black dark:border-o-zinc-700">
                                            <p className="font-bold text-base leading-relaxed dark:text-o-zinc-300">
                                                {profile.headline}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 2. BIO CARD */}
                            {profile.bio && (
                                <div className="bg-[#ff90e8] border-4 border-black dark:border-white shadow-hard p-6 relative overflow-hidden group hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all shrink-0">
                                    <MessageSquare className="absolute -top-4 -right-4 w-24 h-24 text-black opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                                    <div className="relative z-10">
                                        <h3 className="font-black uppercase text-xl text-black mb-3 border-b-2 border-black/20 pb-2 inline-block">
                                            About Me
                                        </h3>
                                        <p className="font-bold text-black text-sm md:text-base leading-relaxed">
                                            {profile.bio}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* 3. NAVIGATION LINKS */}
                            <div className="grid grid-cols-2 gap-4 shrink-0">
                                {profile.links.map((link, index) => {
                                    const colors = ["bg-[#00f0ff]", "bg-[#ccff00]", "bg-white", "bg-[#ffbd2e]"];
                                    const colorClass = colors[index % colors.length];

                                    return (
                                        <a
                                            key={index}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`${colorClass} p-4 border-4 border-black dark:border-white shadow-hard shadow-hard-hover transition-all flex flex-col justify-between h-28 group relative overflow-hidden`}
                                        >
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ArrowUpRight className="w-5 h-5 text-black" />
                                            </div>
                                            <div className="p-1.5 bg-white border-2 border-black w-fit rounded-full">
                                                <div className="text-black">{getLinkIcon(link.title)}</div>
                                            </div>
                                            <span className="font-black text-base uppercase tracking-wider text-black mt-1">
                                                {link.title}
                                            </span>
                                        </a>
                                    );
                                })}
                            </div>

                            {/* 4. SKILLSET */}
                            <div className="bg-[#ff5f56] border-4 border-black dark:border-white shadow-hard p-5 shrink-0">
                                <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-black/20">
                                    <Cpu className="w-6 h-6 text-black" />
                                    <h3 className="font-black uppercase text-xl text-black">Tech Stack</h3>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-white border-2 border-black font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform cursor-default text-black">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* 5. DYNAMIC WIDGETS */}
                            {profile.parsedWidgetSettings && (
                                <div className="w-full shrink-0">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="md"
                                        className="!gap-6"
                                        themeName="neobrutal"
                                    />
                                </div>
                            )}

                            <div className="h-4 w-full shrink-0"></div>
                        </div>

                        {/* --- RIGHT COLUMN: CHAT --- */}
                        <div className="lg:col-span-8 sticky top-4 h-[calc(100vh-2rem)] flex flex-col pb-2 lg:pb-0 min-h-0">
                            <div className="flex-1 bg-white dark:bg-[#0c0c0c] border-4 border-black dark:border-white shadow-hard flex flex-col overflow-hidden relative min-h-0">
                                
                                <div className="bg-[#e0e0e0] dark:bg-o-zinc-900 border-b-4 border-black dark:border-white p-3 flex items-center justify-between select-none shrink-0">
                                    <div className="flex items-center gap-2">
                                        <div className="flex flex-col gap-[2px] px-2">
                                            <div className="w-4 h-[2px] bg-black dark:bg-o-zinc-500"></div>
                                            <div className="w-4 h-[2px] bg-black dark:bg-o-zinc-500"></div>
                                            <div className="w-4 h-[2px] bg-black dark:bg-o-zinc-500"></div>
                                        </div>
                                        <div className="px-3 py-1 bg-white border-2 border-black font-mono font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                                            AI_TERMINAL.exe
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 px-3 py-1 bg-black text-[#ccff00] rounded font-mono text-xs font-bold border border-white/20">
                                            <span className="w-2 h-2 bg-[#ccff00] rounded-full animate-pulse"></span>
                                            ONLINE
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 relative bg-white dark:bg-black overflow-hidden flex flex-col min-h-0">
                                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

                                    <div className="flex-1 relative z-10 min-h-0 flex flex-col overflow-hidden">
                                        <WidgetThemeProvider themeName="neobrutal">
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

                                <div className="h-10 shrink-0 bg-[#ccff00] border-t-4 border-black flex items-center justify-between px-4 text-xs font-black uppercase text-black">
                                    <div className="hidden sm:flex items-center gap-4">
                                        <span>RAM: 64KB OK</span>
                                        <span>// SYSTEM READY</span>
                                    </div>
                                    <Button
                                        onClick={() => setShowBooking(true)}
                                        variant="ghost"
                                        className="h-full hover:bg-black hover:text-[#ccff00] rounded-none px-4 font-black uppercase transition-colors"
                                    >
                                        <Zap className="w-4 h-4 mr-2" />
                                        Book Session
                                    </Button>
                                </div>
                            </div>
                        </div>

                    </div>
                </main>

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="fixed bottom-6 z-50" />
            </div>
        </SessionProvider>
    );
}
