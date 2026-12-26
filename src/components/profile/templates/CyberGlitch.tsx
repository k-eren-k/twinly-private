"use client";

import React, { useState, useEffect, useRef, useCallback, memo } from "react";
import { SessionProvider } from "next-auth/react";
import {
    Github, Music, ExternalLink, Share2, Terminal,
    Zap, Radio, Cpu, Database, Wifi, ChevronRight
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

// --- TYPES ---
interface Link { title: string; url: string; icon?: string; }
export interface ProfileData {
    name: string; username: string; headline: string | null; bio: string | null;
    avatarUrl: string | null; links: Link[]; skills: string[];
    theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}
interface CyberGlitchProps { profile: ProfileData; }

// --- ATOMIC MICRO-COMPONENTS (Sıfır Memory Leak, 60fps) ---
const GlitchText = memo(({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) => {
    const [display, setDisplay] = useState(text);
    const frameRef = useRef<number>(undefined);
    const isHovered = useRef(false);

    const triggerGlitch = useCallback((duration = 400) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            setDisplay(
                text.split("").map((char, index) => {
                    if (char === " ") return " ";
                    if (index < text.length * progress) return text[index];
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join("")
            );

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate);
            } else {
                setDisplay(text);
                if (isHovered.current) {
                    setTimeout(() => triggerGlitch(100), Math.random() * 2000 + 500);
                }
            }
        };
        frameRef.current = requestAnimationFrame(animate);
    }, [text]);

    useEffect(() => {
        const t = setTimeout(() => triggerGlitch(800), delay);
        return () => { clearTimeout(t); if (frameRef.current) cancelAnimationFrame(frameRef.current); };
    }, [triggerGlitch, delay]);

    return (
        <span
            onMouseEnter={() => { isHovered.current = true; triggerGlitch(300); }}
            onMouseLeave={() => { isHovered.current = false; }}
            className={`cursor-crosshair inline-block ${className}`}
            aria-label={text}
        >
            <span aria-hidden="true">{display}</span>
        </span>
    );
});
GlitchText.displayName = "GlitchText";

const LiveSysStats = memo(() => {
    const [stats, setStats] = useState({ cpu: 12, mem: 45, ping: 12 });
    useEffect(() => {
        const interval = setInterval(() => {
            setStats({
                cpu: Math.floor(Math.random() * 15) + 5,
                mem: Math.floor(Math.random() * 5) + 40,
                ping: Math.floor(Math.random() * 4) + 10,
            });
        }, 2000);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="flex gap-4 text-[10px] text-[#00ff41]/60 tracking-widest uppercase font-bold">
            <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> {stats.cpu}%</span>
            <span className="flex items-center gap-1"><Database className="w-3 h-3" /> {stats.mem}GB</span>
            <span className="flex items-center gap-1 text-[#00ff41]"><Wifi className="w-3 h-3 animate-pulse" /> {stats.ping}MS</span>
        </div>
    );
});
LiveSysStats.displayName = "LiveSysStats";

const BackgroundHexStream = memo(() => {
    const [hex, setHex] = useState("");
    useEffect(() => {
        let mounted = true;
        const generate = () => {
            if (!mounted) return;
            const arr = Array.from({ length: 40 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase());
            setHex(arr.join(" "));
            setTimeout(generate, 100);
        };
        generate();
        return () => { mounted = false; };
    }, []);
    return <div className="absolute right-4 top-20 w-8 break-words text-[8px] leading-[10px] text-[#00ff41]/10 font-bold select-none overflow-hidden h-full pointer-events-none" aria-hidden="true">{hex}</div>;
});
BackgroundHexStream.displayName = "BackgroundHexStream";

// --- MAIN ARCHITECTURE ---
export function CyberGlitch({ profile }: CyberGlitchProps) {
    const [showBooking, setShowBooking] = useState(false);
    const [isBooted, setIsBooted] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setIsBooted(true), 100);
        return () => clearTimeout(t);
    }, []);

    const getLinkIcon = useCallback((title: string) => {
        const lower = (title || '').toLowerCase();
        if (lower.includes('github')) return <Github className="w-4 h-4" />;
        if (lower.includes('spotify') || lower.includes('music')) return <Music className="w-4 h-4" />;
        if (lower.includes('twitter') || lower.includes('x')) return <Share2 className="w-4 h-4" />;
        return <ExternalLink className="w-4 h-4" />;
    }, []);

    if (!isBooted) return <div className="h-[100dvh] w-full bg-[#020202]" />;

    return (
        <SessionProvider>
            {/* INJECTED ISOLATED STYLES */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');
                
                :root {
                    --m-green: #00ff41;
                    --m-dark: #002200;
                }
                .cyber-font { font-family: 'Share Tech Mono', monospace; }
                
                /* Advanced Hardware Clipping */
                .clip-sys { clip-path: polygon(0 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%); }
                .clip-btn { clip-path: polygon(15px 0, 100% 0, 100% 100%, 0 100%, 0 15px); }
                
                .bg-cyber-grid {
                    background-image: 
                        linear-gradient(rgba(0, 255, 65, 0.08) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0, 255, 65, 0.08) 1px, transparent 1px);
                    background-size: 50px 50px;
                    transform: perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-200px);
                    animation: planeMove 20s linear infinite;
                    will-change: transform;
                }
                @keyframes planeMove { from { background-position: 0 0; } to { background-position: 0 50px; } }

                .scan-sweep { position: relative; overflow: hidden; }
                .scan-sweep::after {
                    content: ''; position: absolute; top: -100%; left: 0; width: 100%; height: 20px;
                    background: linear-gradient(to bottom, transparent, rgba(0,255,65,0.4), transparent);
                    transition: top 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .scan-sweep:hover::after { top: 200%; transition-duration: 0.8s; }

                /* ÇÖZÜM 1: SCOPED GLOBAL SCROLLBAR. Sadece 'cyber-wrapper' içindeki *TÜM* elementleri (widgetlar dahil) kapsar. */
                .cyber-wrapper *::-webkit-scrollbar { width: 4px; }
                .cyber-wrapper *::-webkit-scrollbar-track { background: #020202; border-left: 1px solid rgba(0,255,65,0.1); }
                .cyber-wrapper *::-webkit-scrollbar-thumb { background: rgba(0,255,65,0.4); border-radius: 0px; }
                .cyber-wrapper *::-webkit-scrollbar-thumb:hover { background: var(--m-green); }

                /* WIDGET OVERRIDE: Yumuşak köşeleri yok et */
                .widget-override * {
                    border-radius: 0px !important;
                    font-family: 'Share Tech Mono', monospace !important;
                }
                
                /* CRT MONITOR OVERLAY */
                .crt-overlay {
                    background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
                    background-size: 100% 2px, 3px 100%;
                }
            `}} />

            {/* ANA APP WRAPPER: "cyber-wrapper" sınıfı eklendi. Tüm siber stiller bu kutunun içine hapsedildi. */}
            <div className="cyber-wrapper h-[100dvh] w-full bg-[#020202] text-[#00ff41] cyber-font selection:bg-[#00ff41] selection:text-black overflow-hidden relative flex flex-col animate-in fade-in duration-1000">
                
                {/* CRT Screen Effect */}
                <div className="absolute inset-0 z-50 pointer-events-none crt-overlay opacity-30 mix-blend-overlay" />

                {/* --- BACKGROUND LAYERS --- */}
                <div className="absolute inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,255,65,0.15)] mix-blend-screen" />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] opacity-40 mix-blend-overlay" />
                    <div className="absolute -bottom-[20%] w-[120%] -left-[10%] h-[80vh] bg-cyber-grid opacity-50" />
                    <BackgroundHexStream />
                </div>

                {/* --- GLOBAL NAV BAR --- */}
                <header className="h-14 shrink-0 w-full z-40 flex justify-between items-center p-3 px-6 border-b border-[#00ff41]/20 bg-[#020202]/90 backdrop-blur-xl relative">
                    <div className="flex items-center gap-4">
                        <div className="relative flex items-center justify-center w-8 h-8 border border-[#00ff41]/40 bg-[#00ff41]/10">
                            <Terminal className="w-4 h-4 text-[#00ff41]" />
                            <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#00ff41] animate-ping" />
                        </div>
                        <div className="flex flex-col leading-none select-none">
                            <span className="text-sm font-bold tracking-[0.3em] uppercase text-white shadow-[#00ff41]">
                                <GlitchText text="NEXUS_CORE" delay={200} />
                            </span>
                            <span className="text-[9px] text-[#00ff41]/50 tracking-[0.2em] mt-1">V.9.4 // KERNEL_ACTIVE</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:block"><LiveSysStats /></div>
                        <div className="w-[1px] h-6 bg-[#00ff41]/20 hidden md:block" />
                        <div className="opacity-60 hover:opacity-100 transition-all duration-300">
                            <ThemeToggle />
                        </div>
                    </div>
                </header>

                {/* --- MAIN CONTENT AREA --- */}
                <main className="flex-1 overflow-y-auto lg:overflow-hidden p-4 lg:p-6 xl:p-8 flex flex-col lg:flex-row gap-6 lg:gap-8 max-w-[1600px] mx-auto w-full relative z-30">

                    {/* === LEFT COLUMN: IDENTITY & DATA === */}
                    <section className="w-full lg:w-[350px] xl:w-[400px] flex-shrink-0 h-auto lg:h-full lg:overflow-y-auto pr-2 flex flex-col gap-6 pb-20 lg:pb-8" aria-label="User Profile Data">

                        {/* Profile Card */}
                        <article className="clip-sys bg-[#050505]/90 backdrop-blur-sm border border-[#00ff41]/30 p-6 relative group shadow-[inset_0_0_30px_rgba(0,255,65,0.02)] hover:border-[#00ff41]/60 transition-colors duration-500">
                            <div className="absolute top-0 left-0 w-2 h-2 bg-[#00ff41]/50" />
                            <div className="absolute top-0 right-0 w-8 h-[2px] bg-[#00ff41]/50" />

                            <div className="flex flex-col items-center text-center relative z-10">
                                <div className="relative mb-6">
                                    <div className="absolute -inset-3 rounded-full border border-[#00ff41]/20 border-t-[#00ff41] animate-[spin_4s_linear_infinite]" />
                                    <div className="absolute -inset-1 rounded-full border border-dashed border-[#00ff41]/30 animate-[spin_10s_linear_infinite_reverse]" />

                                    <Avatar className="w-32 h-32 rounded-full border-4 border-[#020202] ring-1 ring-[#00ff41]/50 bg-[#020202] relative z-10">
                                        <AvatarImage src={profile.avatarUrl || ""} alt={`${profile.name} Avatar`} className="object-cover contrast-[1.1] brightness-90 saturate-0 group-hover:saturate-100 transition-all duration-700" />
                                        <AvatarFallback className="bg-[#050505] text-[#00ff41] text-4xl font-bold font-sans">{profile.name.charAt(0)}</AvatarFallback>
                                    </Avatar>

                                    <div className="absolute bottom-2 -right-2 bg-[#020202] border border-[#00ff41] text-[9px] px-2 py-0.5 text-[#00ff41] tracking-[0.2em] font-bold z-20">
                                        UID:0x{Math.floor(Math.random() * 9999).toString(16).toUpperCase()}
                                    </div>
                                </div>

                                <h1 className="text-3xl font-bold tracking-tighter mb-1 text-[#f4f4f5] uppercase">
                                    <GlitchText text={profile.name} delay={400} />
                                </h1>
                                <p className="text-[10px] text-[#00ff41]/80 mb-6 font-bold tracking-[0.25em] uppercase">
                                    USR_ALIAS: @{profile.username}
                                </p>

                                {profile.headline && (
                                    <div className="w-full bg-[#00ff41]/[0.03] border-l-[3px] border-[#00ff41] p-3 text-left mb-6 relative transition-colors duration-300 hover:bg-[#00ff41]/10">
                                        <p className="text-xs leading-relaxed text-[#00ff41]/80 font-medium">
                                            <span className="text-[#00ff41] mr-2 font-bold select-none">&gt;</span>
                                            {profile.headline}
                                            <span className="animate-pulse font-bold text-[#00ff41] ml-1 select-none">_</span>
                                        </p>
                                    </div>
                                )}

                                <Button
                                    className="w-full bg-[#00ff41]/10 hover:bg-[#00ff41] text-[#00ff41] hover:text-black border border-[#00ff41]/40 rounded-none font-bold tracking-[0.2em] clip-btn h-12 relative group/btn transition-all duration-300 scan-sweep"
                                    onClick={() => setShowBooking(true)}
                                >
                                    <span className="relative z-10 flex items-center text-xs uppercase">
                                        <Zap className="w-4 h-4 mr-2 group-hover/btn:fill-black group-hover/btn:animate-pulse" />
                                        Init_Handshake
                                    </span>
                                </Button>
                            </div>
                        </article>

                        {/* Bio & Stats */}
                        <article className="grid grid-cols-2 gap-4 shrink-0">
                            {profile.bio && (
                                <div className="col-span-2 border border-[#00ff41]/20 bg-[#050505]/80 p-5 relative group hover:border-[#00ff41]/50 transition-colors">
                                    <div className="flex items-center gap-2 border-b border-[#00ff41]/20 pb-2 mb-3">
                                        <Terminal className="w-3 h-3 text-[#00ff41]/70" />
                                        <h3 className="text-[9px] font-bold text-[#00ff41]/70 tracking-widest uppercase">Memory_Bank.log</h3>
                                    </div>
                                    <p className="text-[11px] text-[#00ff41]/80 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
                                </div>
                            )}
                            <div className="border border-[#00ff41]/20 bg-[#050505]/80 p-4 flex flex-col justify-center items-center h-20 relative group hover:bg-[#00ff41]/5 transition-colors">
                                <span className="absolute top-2 left-2 text-[8px] opacity-50 tracking-widest uppercase">Health</span>
                                <span className="text-xl font-bold text-white group-hover:text-[#00ff41] transition-colors">100%</span>
                            </div>
                            <div className="border border-[#00ff41]/20 bg-[#050505]/80 p-4 flex flex-col justify-center items-center h-20 relative group hover:bg-[#00ff41]/5 transition-colors">
                                <span className="absolute top-2 left-2 text-[8px] opacity-50 tracking-widest uppercase">Payloads</span>
                                <span className="text-2xl font-bold text-white group-hover:text-[#00ff41] transition-colors">{profile.skills?.length || 0}</span>
                            </div>
                        </article>

                        {/* Links */}
                        {profile.links && profile.links.length > 0 && (
                            <nav className="border border-[#00ff41]/20 bg-[#050505]/80 p-5 shrink-0">
                                <h3 className="text-[10px] font-bold mb-4 flex items-center gap-2 text-[#00ff41]/70 tracking-widest border-b border-[#00ff41]/20 pb-2">
                                    <Radio className="w-3 h-3" /> NETWORK_NODES
                                </h3>
                                <ul className="flex flex-col gap-2">
                                    {profile.links.map((link, index) => (
                                        <li key={index}>
                                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 border border-[#00ff41]/10 bg-[#020202] hover:border-[#00ff41]/80 hover:bg-[#00ff41]/10 transition-all group duration-300 scan-sweep">
                                                <div className="flex items-center gap-3">
                                                    <div className="text-[#00ff41]/60 group-hover:text-[#00ff41] transition-colors">{getLinkIcon(link.title)}</div>
                                                    <span className="text-[11px] font-bold uppercase tracking-widest text-o-zinc-400 group-hover:text-white transition-colors">{link.title}</span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#00ff41] -translate-x-2 group-hover:translate-x-0 duration-300" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        )}

                        {/* Skills */}
                        {profile.skills && profile.skills.length > 0 && (
                            <article className="border border-[#00ff41]/20 p-5 bg-[#050505]/80 shrink-0">
                                <h3 className="text-[10px] font-bold mb-4 text-[#00ff41]/70 tracking-widest border-b border-[#00ff41]/20 pb-2">LOADED_LIBRARIES</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill, i) => (
                                        <span key={i} className="text-[10px] border border-[#00ff41]/30 px-2 py-1 bg-[#020202] text-[#00ff41]/80 hover:bg-[#00ff41] hover:text-black transition-colors cursor-crosshair uppercase tracking-widest">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </article>
                        )}

                        {/* Widgets - Widget Override class'ı eklendi (Yuvarlak köşeleri ve fontu ezer) */}
                        {profile.parsedWidgetSettings && (
                            <aside className="border border-[#00ff41]/20 p-5 bg-[#050505]/80 shrink-0 mb-8 lg:mb-0 widget-override">
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    spacing="md"
                                    themeName="cyberglitch"
                                />
                            </aside>
                        )}
                    </section>

                    {/* === RIGHT COLUMN: MAINFRAME TERMINAL (Chat) === */}
                    <section className="flex-1 h-[600px] lg:h-full flex flex-col min-w-0 min-h-0 relative" aria-label="Communication Terminal">

                        <div className="flex-1 border border-[#00ff41]/40 bg-[#050505]/95 backdrop-blur-xl relative flex flex-col clip-sys shadow-[0_0_50px_rgba(0,255,65,0.03)] z-10 transition-all duration-500 hover:border-[#00ff41]/60 min-h-0">

                            <div className="absolute top-1/4 -left-[1px] w-[2px] h-12 bg-[#00ff41] shadow-[0_0_8px_#00ff41]" />
                            <div className="absolute bottom-1/4 -right-[1px] w-[2px] h-20 bg-[#00ff41] opacity-50" />

                            {/* Terminal Header */}
                            <header className="h-12 shrink-0 border-b border-[#00ff41]/30 bg-[#00ff41]/10 flex items-center justify-between px-5 select-none">
                                <div className="flex items-center gap-3">
                                    <div className="relative flex items-center justify-center">
                                        <div className="w-2.5 h-2.5 rounded-full bg-[#00ff41] shadow-[0_0_10px_#00ff41]" />
                                        <div className="absolute w-2.5 h-2.5 rounded-full bg-[#00ff41] animate-ping opacity-50" />
                                    </div>
                                    <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#f4f4f5]">Secure_Channel</span>
                                </div>
                                <div className="flex gap-1.5 opacity-40">
                                    <div className="w-1.5 h-1.5 bg-[#00ff41]" />
                                    <div className="w-1.5 h-1.5 bg-[#00ff41]" />
                                    <div className="w-1.5 h-1.5 bg-[#00ff41]" />
                                </div>
                            </header>

                            {/* ÇÖZÜM 2: CHAT BÖLÜMÜ. overflow-y-auto kaldırıldı! 
                                ChatInterface bileşeni zaten flex yapısıyla kendi iç scroll'unu yönetir. 
                                Biz onu sadece w-full h-full bir kutu içine bırakıyoruz. 
                            */}
                            <div className="flex-1 w-full h-full relative flex flex-col min-h-0 bg-transparent overflow-hidden z-20">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,30,0,0.4)_100%)] pointer-events-none z-10" />

                                <div className="flex-1 w-full h-full relative z-20 flex flex-col">
                                    <WidgetThemeProvider themeName="cyberglitch">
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

                            {/* Terminal Footer */}
                            <footer className="h-8 shrink-0 border-t border-[#00ff41]/30 bg-[#020202] flex items-center justify-between px-5 text-[9px] text-[#00ff41]/50 tracking-widest uppercase select-none">
                                <span className="flex items-center gap-2">
                                    Awaiting_Input <span className="animate-pulse w-1.5 h-3 bg-[#00ff41]/70 inline-block" />
                                </span>
                                <span className="font-mono">{new Date().toISOString().split('T')[0]}</span>
                            </footer>
                        </div>

                        {/* Alt Metadatalar */}
                        <div className="mt-3 shrink-0 flex justify-between opacity-30 text-[9px] tracking-[0.3em] px-2 select-none uppercase">
                            <span>PORT: 443_SECURE</span>
                            <span>ENC: QUANTUM_AES256</span>
                        </div>
                    </section>
                </main>

                <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} hostUsername={profile.username} hostName={profile.name} />
                
                {/* Z-index düzeltildi ki crt-overlay ile çakışmasın */}
                <Branding left className="absolute bottom-4 left-6 md:bottom-6 opacity-40 hover:opacity-100 transition-opacity z-[60] mix-blend-screen pointer-events-none" />
            </div>
        </SessionProvider>
    );
}
