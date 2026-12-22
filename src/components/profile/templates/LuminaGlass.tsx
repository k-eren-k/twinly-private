"use client";

import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import {
    Github, Music, ExternalLink, Share2,
    Sparkles, MessageSquare, LayoutGrid, Calendar, User
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";

import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "@/lib/widget-types";

export function LuminaGlass({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [activeTab, setActiveTab] = useState<'bio' | 'chat' | 'content'>('bio');
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const getLinkIcon = (title: string) => {
        const lower = (title || '').toLowerCase();
        if (lower.includes('github')) return <Github className="w-4 h-4" />;
        if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-4 h-4" />;
        if (lower.includes('twitter') || lower.includes('x.com')) return <Share2 className="w-4 h-4" />;
        return <ExternalLink className="w-4 h-4" />;
    };

    if (!mounted) return null;

    return (
        <SessionProvider>
            <style jsx global>{`
                .glass-surface {
                    background: rgba(255, 255, 255, 0.7);
                    backdrop-filter: blur(30px) saturate(170%);
                    border: 1px solid rgba(255, 255, 255, 0.5);
                }
                .dark .glass-surface {
                    background: rgba(12, 12, 12, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

                /* Widget'lar arası 5px gap */
                .vault-spacing > * { gap: 25px !important; margin-bottom: 5px !important;margin-top: 25px !important; }

                /* Mobil Nav */
                .mobile-nav {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(20px);
                    border-top: 1px solid rgba(255,255,255,0.3);
                }
                .dark .mobile-nav {
                    background: rgba(0, 0, 0, 0.6);
                    border-top: 1px solid rgba(255,255,255,0.05);
                }

                /*
                 * CHAT LAYOUT OVERRIDE
                 * ChatInterface'in kendi iç layout'unu zorla düzeltir.
                 * ChatInterface bileşeninde ideal yapı:
                 *   <div class="flex flex-col h-full">
                 *     <div class="flex-1 min-h-0 overflow-y-auto">  ← mesajlar
                 *     <div class="flex-shrink-0">                    ← input
                 *   </div>
                 */
                .chat-inner-wrap {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                /* ChatInterface kök elementini override */
                .chat-inner-wrap > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                /* Mesaj scroll alanı */
                .chat-inner-wrap > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                }
                /* Input alanı - sabit alt */
                .chat-inner-wrap > div > div:last-child {
                    flex-shrink: 0 !important;
                }
            `}</style>

            <div className="min-h-[100dvh] w-full relative flex items-center justify-center bg-[#f8f9fb] dark:bg-[#020202] transition-colors duration-700 overflow-hidden">

                {/* Arka plan blobları */}
                <div className="fixed top-[-10%] left-[-10%] w-[600px] h-[600px] bg-o-indigo-200/40 dark:bg-o-indigo-900/10 rounded-full blur-[140px] animate-pulse" />
                <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-rose-200/30 dark:bg-rose-900/10 rounded-full blur-[140px]" />

                {/* ANA KONTEYNER */}
                <div className="relative z-10 w-full max-w-6xl h-[100dvh] md:h-[85vh] glass-surface md:rounded-[50px] flex flex-col md:flex-row overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] border-none">

                    {/* ── SIDEBAR ── */}
                    <aside className="w-full md:w-[320px] lg:w-[380px] flex-shrink-0 flex flex-col bg-white/30 dark:bg-black/20 border-b md:border-b-0 md:border-r border-black/5 dark:border-white/5">

                        <div className="p-6 md:p-8 flex flex-row md:flex-col items-center justify-between md:justify-start">
                            <div className="flex items-center gap-4 md:flex-col md:text-center md:w-full">
                                <div className="relative group">
                                    <div className="absolute -inset-1.5 bg-gradient-to-tr from-cyan-400 to-o-indigo-500 rounded-[35%] blur-lg opacity-30 animate-pulse" />
                                    <Avatar className="w-14 h-14 md:w-32 md:h-32 border-2 border-white dark:border-o-zinc-800 rounded-[22px] md:rounded-[40px] shadow-lg">
                                        <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback>{profile.name[0]}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="flex flex-col md:mt-6">
                                    <h2 className="text-lg md:text-2xl font-black text-o-zinc-900 dark:text-white tracking-tight">{profile.name}</h2>
                                    <p className="text-xs md:text-sm font-bold text-o-indigo-500 tracking-wider">@{profile.username}</p>
                                </div>
                            </div>
                            <div className="md:absolute md:top-8 md:right-8">
                                <ThemeToggle />
                            </div>
                        </div>

                        <nav className="hidden md:flex flex-col gap-3 px-8 mt-4">
                            {[
                                { id: 'bio', label: 'Overview', icon: User, color: 'bg-blue-500/10 text-blue-600' },
                                { id: 'chat', label: 'Concierge AI', icon: MessageSquare, color: 'bg-o-purple-500/10 text-o-purple-600' },
                                { id: 'content', label: 'Media Vault', icon: LayoutGrid, color: 'bg-orange-500/10 text-orange-600' }
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id as any)}
                                    className={`flex items-center gap-4 px-6 py-4 rounded-[26px] transition-all duration-300 font-bold text-sm ${activeTab === item.id
                                            ? 'bg-white dark:bg-o-zinc-800 shadow-sm translate-x-2'
                                            : 'hover:bg-white/40 dark:hover:bg-white/5 opacity-50 hover:opacity-100'
                                        }`}
                                >
                                    <div className={`p-2 rounded-xl ${item.color}`}><item.icon className="w-4 h-4" /></div>
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        <div className="hidden md:flex flex-col gap-6 p-8 mt-auto">
                            <div className="flex gap-2">
                                {profile.links.map((link: any, i: number) => (
                                    <a key={i} href={link.url} target="_blank" className="p-3 rounded-2xl bg-white/50 dark:bg-o-zinc-900 hover:scale-110 transition-transform text-o-zinc-600 dark:text-o-zinc-400">
                                        {getLinkIcon(link.title)}
                                    </a>
                                ))}
                            </div>
                            <Button onClick={() => setShowBooking(true)} className="w-full h-14 rounded-3xl bg-o-zinc-900 dark:bg-white text-white dark:text-o-zinc-900 font-black tracking-wide shadow-xl">
                                <Calendar className="w-4 h-4 mr-2" /> Book Now
                            </Button>
                        </div>
                    </aside>

                    {/* ── MAIN ──
                        position: relative → child'ların absolute inset-0 çalışması için
                        overflow-hidden   → taşmayı engeller
                    */}
                    <main className="flex-1 relative min-h-0 overflow-hidden">

                        {/* TAB: BIO */}
                        {activeTab === 'bio' && (
                            <div className="absolute inset-0 overflow-y-auto hide-scrollbar pb-24 md:pb-0">
                                <div className="p-8 md:p-16">
                                    <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
                                        <span className="inline-block px-4 py-1 rounded-full bg-o-zinc-100 dark:bg-o-zinc-800 text-[10px] font-black uppercase tracking-[0.2em] mb-8">About Me</span>
                                        <h1 className="text-4xl md:text-6xl font-black text-o-zinc-900 dark:text-white mb-8 leading-[1.05] tracking-tighter">
                                            {profile.headline || "Architect of Digital Aesthetics"}
                                        </h1>
                                        <p className="text-lg md:text-xl text-o-zinc-500 dark:text-o-zinc-400 leading-relaxed mb-12 font-medium">
                                            {profile.bio}
                                        </p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {profile.skills.map((s: string, i: number) => (
                                                <div key={i} className="px-5 py-4 rounded-[24px] bg-white/40 dark:bg-white/5 border border-white/20 text-xs font-bold text-center">
                                                    {s}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB: CHAT
                            absolute inset-0 → alanı TAMAMEN doldurur, boşluk kalmaz
                            flex flex-col   → header (sabit) + chat area (esnek)
                        */}
                        {activeTab === 'chat' && (
                            <div className="absolute inset-0 flex flex-col bg-white/40 dark:bg-o-zinc-900/40">

                                {/* Başlık - flex-shrink-0, küçülmez */}
                                <div className="flex-shrink-0 px-8 py-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2.5 h-2.5 rounded-full bg-o-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                        <span className="text-xs font-black uppercase tracking-widest opacity-60">Neural Assistant</span>
                                    </div>
                                    <Sparkles className="w-4 h-4 text-o-indigo-500" />
                                </div>

                                {/* ChatInterface alanı
                                    flex-1 min-h-0 → kalan tüm yüksekliği doldurur
                                    chat-inner-wrap → ChatInterface iç layout'unu override eder
                                    
                                    Eğer override çalışmazsa ChatInterface.tsx içinde:
                                    - Ana wrapper: "flex flex-col h-full"
                                    - Mesaj listesi: "flex-1 min-h-0 overflow-y-auto hide-scrollbar"
                                    - Input: "flex-shrink-0"
                                    yapısını kullan.
                                */}
                                <div className="flex-1 min-h-0 overflow-hidden chat-inner-wrap">
                                    <WidgetThemeProvider themeName="luminaglass">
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

                        {/* TAB: CONTENT */}
                        {activeTab === 'content' && (
                            <div className="absolute inset-0 overflow-y-auto hide-scrollbar pb-24 md:pb-0">
                                <div className="p-6 md:p-12">
                                    <div className="max-w-3xl mx-auto vault-spacing">
                                        <div className="flex items-end justify-between mb-8">
                                            <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter">Vault</h2>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Digital Assets</p>
                                                <div className="h-1 w-12 bg-o-indigo-500 ml-auto mt-1 rounded-full" />
                                            </div>
                                        </div>
                                        {profile.parsedWidgetSettings && (
                                            <WidgetRenderer
                                                settings={profile.parsedWidgetSettings}
                                                products={profile.products || []}
                                                username={profile.username}
                                                spacing="lg"
                                                themeName="luminaglass"
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                    </main>

                    {/* MOBILE NAV */}
                    <nav className="fixed bottom-6 left-6 right-6 h-20 md:hidden flex items-center justify-around px-6 rounded-[32px] mobile-nav shadow-2xl z-[100]">
                        {[
                            { id: 'bio', icon: User },
                            { id: 'chat', icon: MessageSquare },
                            { id: 'content', icon: LayoutGrid }
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id as any)}
                                className={`p-4 rounded-2xl transition-all duration-300 ${activeTab === item.id
                                        ? 'bg-o-indigo-500 text-white scale-110 shadow-lg'
                                        : 'text-o-zinc-400'
                                    }`}
                            >
                                <item.icon className="w-6 h-6" />
                            </button>
                        ))}
                        <div className="w-[1px] h-8 bg-o-zinc-200 dark:bg-o-zinc-800 mx-2" />
                        <button onClick={() => setShowBooking(true)} className="p-4 rounded-2xl text-o-zinc-900 dark:text-white">
                            <Calendar className="w-6 h-6" />
                        </button>
                    </nav>

                </div>

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="bottom-8 hidden md:flex opacity-30 hover:opacity-100 transition-opacity" />
            </div>
        </SessionProvider>
    );
}
