"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { Github, Music, ExternalLink, Share2, ArrowUpRight, Zap } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

// --- TYPES & INTERFACES ---
export interface Link {
    readonly title: string;
    readonly url: string;
    readonly icon?: string;
}

export interface ProfileData {
    readonly name: string;
    readonly username: string;
    readonly headline: string | null;
    readonly bio: string | null;
    readonly avatarUrl: string | null;
    readonly links: Link[];
    readonly skills: string[];
    readonly theme?: string;
    readonly designTemplate?: string;
    readonly parsedWidgetSettings?: WidgetSettings;
    readonly products?: Product[];
}

interface SwissCleanProps {
    readonly profile: ProfileData;
}

// --- UTILITIES ---
// Performans: Bileşen dışına alındı
const getLinkIcon = (title: string): React.ReactNode => {
    const lower = (title || '').toLowerCase();
    if (lower.includes('github')) return <Github className="w-4 h-4" aria-hidden="true" />;
    if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-4 h-4" aria-hidden="true" />;
    if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-4 h-4" aria-hidden="true" />;
    return <ExternalLink className="w-4 h-4" aria-hidden="true" />;
};

// --- MAIN COMPONENT ---
export function SwissClean({ profile }: SwissCleanProps) {
    const [showBooking, setShowBooking] = useState<boolean>(false);
    const [mounted, setMounted] = useState<boolean>(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-up {
                    animation: fadeInUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                    opacity: 0;
                }
                .delay-100 { animation-delay: 0.1s; }
                .delay-200 { animation-delay: 0.2s; }
                .delay-300 { animation-delay: 0.3s; }
                .delay-400 { animation-delay: 0.4s; }
                .delay-500 { animation-delay: 0.5s; }

                /* Minimalist Swiss Scrollbar */
                .custom-swiss-scroll::-webkit-scrollbar { width: 4px; }
                .custom-swiss-scroll::-webkit-scrollbar-track { background: transparent; }
                .custom-swiss-scroll::-webkit-scrollbar-thumb { background: rgba(150, 150, 150, 0.3); border-radius: 4px; }
                .custom-swiss-scroll::-webkit-scrollbar-thumb:hover { background: rgba(150, 150, 150, 0.6); }
            `}} />

            {/* DIŞ KAPSAYICI: Dinamik yükseklik h-[100dvh] mobil tarayıcı barları için */}
            <div suppressHydrationWarning className="h-[100dvh] w-full bg-[#EAEAEA] dark:bg-[#000000] flex justify-center font-sans transition-colors duration-500 overflow-hidden px-0 md:px-12 lg:px-32 xl:px-48">

                {/* ANA PANEL: */}
                <div className="w-full h-full bg-white dark:bg-[#09090b] shadow-2xl shadow-black/10 dark:shadow-white/5 md:border-x border-white/50 dark:border-o-zinc-800 flex flex-col relative overflow-hidden">

                    {/* HEADER */}
                    <header className="flex-none h-16 w-full z-50 bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-o-zinc-200 dark:border-o-zinc-800">
                        <div className="h-full px-6 md:px-8 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                                <span className="text-xs font-bold tracking-[0.2em] uppercase text-o-zinc-900 dark:text-o-zinc-100">
                                    Portfolio_26
                                </span>
                            </div>
                            <ThemeToggle />
                        </div>
                    </header>

                    {/* İÇERİK (Split Screen) - Mobilde dikey kayar, Desktopta yan yana durur */}
                    <main className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden relative z-10 custom-swiss-scroll">

                        {/* SOL TARAF (PROFILE & WIDGETS) */}
                        {/* Desktop'ta h-full ve kendi içinde scroll olur. Mobilde içeriği kadar uzar. */}
                        <div className="w-full lg:w-[420px] xl:w-[480px] h-auto lg:h-full lg:overflow-y-auto custom-swiss-scroll bg-white dark:bg-[#09090b] relative z-10 lg:border-r border-o-zinc-200 dark:border-o-zinc-800 shrink-0">
                            
                            {/* Noktalı arkaplan deseni */}
                            <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
                                style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
                            </div>

                            <div className="relative z-10 px-6 py-10 md:px-8 md:py-12 flex flex-col min-h-max pb-16 lg:pb-24">
                                <div className={`mb-10 ${mounted ? 'animate-fade-up' : 'opacity-0'}`}>
                                    <Avatar className="w-20 h-20 md:w-24 md:h-24 mb-6 ring-1 ring-o-zinc-200 dark:ring-o-zinc-800 rounded-2xl">
                                        <AvatarImage src={profile.avatarUrl || ""} alt={profile.name} className="object-cover rounded-2xl" />
                                        <AvatarFallback className="rounded-2xl bg-o-zinc-100 dark:bg-o-zinc-800 text-2xl">{profile.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-o-zinc-900 dark:text-white mb-3">
                                        {profile.name}
                                    </h1>
                                    <p className="text-lg text-o-zinc-500 dark:text-o-zinc-400 font-medium">
                                        {profile.headline}
                                    </p>
                                </div>

                                <div className="space-y-8 flex-1">
                                    {profile.bio && (
                                        <p className={`text-o-zinc-600 dark:text-o-zinc-300 leading-relaxed text-base md:text-lg font-light ${mounted ? 'animate-fade-up delay-100' : 'opacity-0'}`}>
                                            {profile.bio}
                                        </p>
                                    )}

                                    <div className={`${mounted ? 'animate-fade-up delay-200' : 'opacity-0'}`}>
                                        <h2 className="text-[10px] font-bold uppercase tracking-widest text-o-zinc-400 mb-3">Connect</h2>
                                        <div className="flex flex-col gap-2">
                                            {profile.links.map((link, index) => (
                                                <a key={index} href={link.url} target="_blank" rel="noreferrer"
                                                    className="flex items-center justify-between px-4 py-3 bg-o-zinc-50 dark:bg-o-zinc-800/30 border border-o-zinc-200 dark:border-o-zinc-800/80 rounded-xl hover:border-orange-500 dark:hover:border-orange-500 transition-all text-sm text-o-zinc-700 dark:text-o-zinc-300 group">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-o-zinc-400 group-hover:text-orange-500 transition-colors">{getLinkIcon(link.title)}</span>
                                                        <span className="font-medium">{link.title}</span>
                                                    </div>
                                                    <ArrowUpRight className="w-4 h-4 text-o-zinc-300 dark:text-o-zinc-600 group-hover:text-orange-500 transition-colors" />
                                                </a>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={`${mounted ? 'animate-fade-up delay-300' : 'opacity-0'}`}>
                                        <h2 className="text-[10px] font-bold uppercase tracking-widest text-o-zinc-400 mb-3">Expertise</h2>
                                        <div className="flex flex-wrap gap-2">
                                            {profile.skills.map((skill, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-o-zinc-100 dark:bg-o-zinc-800/80 text-o-zinc-700 dark:text-o-zinc-300 text-xs font-semibold uppercase tracking-wide rounded-md border border-o-zinc-200 dark:border-o-zinc-700/50">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={`pt-4 ${mounted ? 'animate-fade-up delay-400' : 'opacity-0'}`}>
                                        <Button onClick={() => setShowBooking(true)} className="w-full bg-o-zinc-900 dark:bg-o-zinc-100 text-white dark:text-black py-6 rounded-xl text-base font-bold shadow-xl hover:shadow-orange-500/10 hover:-translate-y-0.5 transition-all duration-300 border border-transparent dark:hover:border-orange-500/30">
                                            Get in touch
                                        </Button>
                                    </div>

                                    {/* DYNAMIC WIDGETS */}
                                    {profile.parsedWidgetSettings && (
                                        <div className={`pt-6 ${mounted ? 'animate-fade-up delay-500' : 'opacity-0'}`}>
                                            <WidgetRenderer
                                                settings={profile.parsedWidgetSettings}
                                                products={profile.products || []}
                                                username={profile.username}
                                                spacing="md"
                                                themeName="swissclean"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className={`mt-12 pt-6 border-t border-o-zinc-200 dark:border-o-zinc-800/80 flex justify-between items-center ${mounted ? 'animate-fade-up delay-500' : 'opacity-0'}`}>
                                    <div className="flex items-center gap-2 text-o-zinc-400">
                                        <Zap className="w-4 h-4 text-orange-500" />
                                        <span className="text-[10px] font-bold tracking-widest uppercase text-o-zinc-500">Bioas System</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SAĞ TARAF (CHAT) */}
                        {/* Desktop'ta h-full ve flex-1, Mobilde sabit yükseklik h-[600px] */}
                        <div className="flex-1 bg-o-zinc-50/50 dark:bg-[#0c0c0c] relative flex flex-col h-[600px] lg:h-full overflow-hidden min-h-0 shrink-0">
                            
                            {/* Accent Line */}
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-orange-400 via-pink-500 to-o-purple-500 z-20 opacity-80" />
                            
                            <div className="w-full h-full relative z-10 flex flex-col min-h-0">
                                <WidgetThemeProvider themeName="swissclean">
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

                    </main>
                </div>

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                {/* Integrated Branding - Desktop Only (so it doesn't overlap chat on mobile) */}
                <Branding left className="bottom-6 z-50 hidden lg:flex" />
            </div>
        </SessionProvider>
    );
}
