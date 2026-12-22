"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { Github, Music, ExternalLink, Share2, Sparkles, MessageCircle, Calendar, Command, ArrowUpRight, Terminal, Globe } from "lucide-react";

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

export function MinimalGlass({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);

    const getLinkIcon = (title: string) => {
        const lower = (title || '').toLowerCase();
        if (lower.includes('github')) return <Github className="w-4 h-4" />;
        if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-4 h-4" />;
        if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-4 h-4" />;
        return <ExternalLink className="w-4 h-4" />;
    };

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes aurora {
                    0% { background-position: 50% 50%, 50% 50%; }
                    50% { background-position: 100% 0%, 0% 100%; }
                    100% { background-position: 50% 50%, 50% 50%; }
                }
                .animate-aurora {
                    animation: aurora 20s infinite alternate;
                }
                .bg-grid-subtle {
                    background-size: 30px 30px;
                    background-image: linear-gradient(to right, rgba(128, 128, 128, 0.05) 1px, transparent 1px),
                                      linear-gradient(to bottom, rgba(128, 128, 128, 0.05) 1px, transparent 1px);
                }
                .glass-panel {
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
                .dark .glass-panel {
                    background: rgba(0, 0, 0, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
            `}} />

            {/* WRAPPER: min-h-screen ve pt-24 pb-12 ile tüm sayfanın kaymasını sağlıyoruz */}
            <div suppressHydrationWarning className="relative min-h-screen w-full bg-[#FAFAFA] dark:bg-[#050505] font-sans text-o-zinc-900 dark:text-o-zinc-100 transition-colors duration-700 flex justify-center pt-24 pb-12">

                {/* BACKGROUND */}
                <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                    <div className="absolute inset-0 bg-grid-subtle z-0" />
                    <div className="absolute top-[-10%] left-[20%] w-[35vw] h-[35vw] bg-blue-500/20 dark:bg-blue-600/10 rounded-full blur-[80px] animate-pulse" />
                    <div className="absolute bottom-[-10%] right-[20%] w-[30vw] h-[30vw] bg-o-purple-500/20 dark:bg-o-purple-600/10 rounded-full blur-[80px] animate-pulse delay-1000" />
                </div>

                {/* NAVBAR: Fixed ve top-4 */}
                <div className="fixed top-4 z-50">
                    <div className="glass-panel px-4 py-2 rounded-full shadow-xl shadow-black/5 flex items-center gap-3 scale-90 origin-top">
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-o-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-o-emerald-500"></span>
                            </span>
                            <span className="text-[10px] font-bold tracking-widest uppercase text-o-zinc-500 dark:text-o-zinc-400">
                                Online
                            </span>
                        </div>
                        <div className="h-3 w-[1px] bg-o-zinc-200 dark:bg-o-zinc-800" />
                        <ThemeToggle />
                    </div>
                </div>

                {/* MAIN GRID: items-start ile kendi içeriklerine göre yükseklik alır */}
                <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-4 px-4 items-start">

                    {/* LEFT COLUMN: İçeriği kadar uzar ve sayfa ile kayar */}
                    <div className="lg:col-span-4 flex flex-col gap-3">

                        {/* 1. PROFILE CARD */}
                        <div className="glass-panel rounded-3xl p-6 flex flex-col items-center text-center relative overflow-hidden group shrink-0">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-o-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="relative mb-4">
                                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-o-purple-500 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
                                <Avatar className="w-20 h-20 border border-white/20 dark:border-white/10 shadow-lg">
                                    <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover" />
                                    <AvatarFallback className="text-2xl bg-o-zinc-100 dark:bg-o-zinc-900">{profile.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight mb-1">{profile.name}</h1>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-xs text-o-zinc-500 dark:text-o-zinc-400 font-medium">@{profile.username}</span>
                                <span className="px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-bold uppercase tracking-wide border border-blue-500/20">
                                    Pro
                                </span>
                            </div>

                            {profile.headline && (
                                <p className="text-xs text-o-zinc-600 dark:text-o-zinc-300 leading-relaxed max-w-[95%] font-medium">
                                    {profile.headline}
                                </p>
                            )}
                        </div>

                        {/* 2. LINKS & INFO */}
                        <div className="glass-panel rounded-3xl p-5 flex flex-col relative">
                            <div className="space-y-5">
                                {/* Bio */}
                                {profile.bio && (
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-o-zinc-400">
                                            <Sparkles className="w-3 h-3" /> Bio
                                        </div>
                                        <p className="text-xs text-o-zinc-600 dark:text-o-zinc-400 leading-relaxed font-light">
                                            {profile.bio}
                                        </p>
                                    </div>
                                )}

                                {/* Links */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-o-zinc-400">
                                        <Globe className="w-3 h-3" /> Connect
                                    </div>
                                    <div className="grid grid-cols-1 gap-1.5">
                                        {profile.links.map((link, index) => (
                                            <a
                                                key={index}
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group flex items-center justify-between p-2 rounded-lg bg-white/50 dark:bg-white/5 border border-o-zinc-200/50 dark:border-white/5 hover:bg-white dark:hover:bg-white/10 transition-all duration-200 hover:shadow-sm"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="p-1.5 bg-o-zinc-100 dark:bg-o-zinc-800 rounded-md text-o-zinc-600 dark:text-o-zinc-300 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                                        {getLinkIcon(link.title)}
                                                    </div>
                                                    <span className="text-xs font-semibold">{link.title}</span>
                                                </div>
                                                <ArrowUpRight className="w-3 h-3 text-o-zinc-400 group-hover:text-o-zinc-900 dark:group-hover:text-white transition-colors" />
                                            </a>
                                        ))}
                                    </div>
                                </div>

                                {/* Tech Stack */}
                                <div className="space-y-1.5 pb-4">
                                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-o-zinc-400">
                                        <Terminal className="w-3 h-3" /> Stack
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        {profile.skills.map((skill, i) => (
                                            <span key={i} className="px-2 py-0.5 bg-o-zinc-100 dark:bg-white/5 border border-o-zinc-200 dark:border-white/10 rounded-md text-[10px] font-medium text-o-zinc-600 dark:text-o-zinc-300 hover:bg-o-zinc-200 dark:hover:bg-white/10 cursor-default transition-colors">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* DYNAMIC WIDGETS */}
                                {profile.parsedWidgetSettings && (
                                    <div className="pt-2">
                                        <WidgetRenderer
                                            settings={profile.parsedWidgetSettings}
                                            products={profile.products || []}
                                            username={profile.username}
                                            spacing="sm"
                                            themeName="minimalglass"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Sticky Button */}
                            <div className="pt-4 mt-2 border-t border-o-zinc-200/50 dark:border-white/10">
                                <Button
                                    className="w-full bg-o-zinc-900 dark:bg-white text-white dark:text-black hover:bg-o-zinc-800 dark:hover:bg-o-zinc-200 rounded-xl h-10 text-xs font-bold shadow-lg transition-transform hover:scale-[1.01]"
                                    onClick={() => setShowBooking(true)}
                                >
                                    <Calendar className="w-3.5 h-3.5 mr-2" />
                                    Book a Meeting
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: CHAT (Sticky ve Ekran Yüksekliğinde) */}
                    <div className="lg:col-span-8 h-[calc(100vh-8rem)] sticky top-24 glass-panel rounded-3xl flex flex-col relative overflow-hidden shadow-2xl shadow-black/5">
                        {/* Header */}
                        <div className="h-14 px-5 border-b border-o-zinc-200/50 dark:border-white/5 flex items-center justify-between bg-white/30 dark:bg-white/5 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-o-indigo-600 flex items-center justify-center text-white shadow-md">
                                        <MessageCircle className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-black dark:bg-[#050505] rounded-full flex items-center justify-center">
                                        <span className="w-1.5 h-1.5 bg-o-emerald-500 rounded-full animate-pulse"></span>
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-xs font-bold text-o-zinc-900 dark:text-white leading-none mb-0.5">AI Concierge</h2>
                                    <p className="text-[9px] font-medium text-o-zinc-500 dark:text-o-zinc-400 uppercase tracking-wide">
                                        Powered by Bioas
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="hidden md:flex items-center gap-1.5 px-2 py-1 bg-o-zinc-100/50 dark:bg-white/5 border border-o-zinc-200 dark:border-white/5 rounded-md">
                                    <Command className="w-2.5 h-2.5 text-o-zinc-400" />
                                    <span className="text-[9px] font-medium text-o-zinc-500">Ask anything</span>
                                </div>
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 relative bg-gradient-to-b from-white/40 to-white/10 dark:from-white/5 dark:to-transparent flex flex-col overflow-hidden min-h-0">
                            <WidgetThemeProvider themeName="minimalglass">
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

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                {/* Integrated Branding */}
                <Branding left className="fixed bottom-6 z-50" />
            </div>
        </SessionProvider>
    );
}
