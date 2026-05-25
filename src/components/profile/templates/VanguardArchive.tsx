"use client";

import { useState, useMemo, useCallback, memo, useRef, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { 
    ArrowUpRight, 
    MessageSquare, 
    Plus, 
    Terminal, 
    ScanBarcode, 
    Fingerprint, 
    Minus,
    Send,
    Maximize2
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

// ==========================================
// TYPES & INTERFACES
// ==========================================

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

// ==========================================
// CONSTANTS
// ==========================================

const TICKER_ITEMS = [
    "SYSTEM_READY", 
    "ARCHIVE_V.3.0", 
    "AVAILABLE_FOR_HIRE", 
    "SECURE_CONNECTION",
    "REACT_NATIVE", 
    "NEXT_JS", 
    "TYPESCRIPT", 
    "UI/UX_ENGINEERING"
] as const;

const CSS_STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;500;700&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
    
    .font-display { font-family: 'Space Grotesk', sans-serif; }
    .font-mono-tech { font-family: 'Space Mono', monospace; }
    
    .bg-millimetric {
        background-size: 20px 20px;
        background-image: linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px),
                          linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
    }
    .dark .bg-millimetric {
        background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                          linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
    }

    .marquee-container {
        overflow: hidden;
        white-space: nowrap;
        mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
    }
    .marquee-content {
        display: inline-block;
        animation: marquee 25s linear infinite;
        will-change: transform;
    }
    @keyframes marquee {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
    }

    .brutalist-shadow {
        box-shadow: 4px 4px 0px 0px rgba(0,0,0,1);
    }
    .dark .brutalist-shadow {
        box-shadow: 4px 4px 0px 0px rgba(255,255,255,1);
    }
    .brutalist-shadow-hover:hover {
        transform: translate(-2px, -2px);
        box-shadow: 6px 6px 0px 0px rgba(0,0,0,1);
    }
    .dark .brutalist-shadow-hover:hover {
        box-shadow: 6px 6px 0px 0px rgba(255,255,255,1);
    }
    
    .scan-line {
        position: absolute;
        width: 100%;
        height: 2px;
        background: currentColor;
        opacity: 0.3;
        animation: scan 3s linear infinite;
    }
    @keyframes scan {
        0% { top: 0%; }
        100% { top: 100%; }
    }

    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

    /* Chat specific styles */
    .chat-messages {
        scrollbar-width: thin;
        scrollbar-color: rgba(255,255,255,0.2) transparent;
    }
    .chat-messages::-webkit-scrollbar {
        width: 6px;
    }
    .chat-messages::-webkit-scrollbar-track {
        background: transparent;
    }
    .chat-messages::-webkit-scrollbar-thumb {
        background-color: rgba(255,255,255,0.2);
        border-radius: 3px;
    }
` as const;

// ==========================================
// SUB-COMPONENTS
// ==========================================

interface TickerProps {
    items: readonly string[];
}

const Ticker = memo(function Ticker({ items }: TickerProps) {
    return (
        <div className="fixed top-0 left-0 w-full h-8 bg-black dark:bg-[#FFD700] text-white dark:text-black z-50 flex items-center border-b-2 border-black dark:border-[#FFD700] overflow-hidden font-mono-tech text-xs font-bold uppercase tracking-widest">
            <div className="marquee-container w-full">
                <div className="marquee-content">
                    {items.map((item, i) => (
                        <span key={i} className="mx-8">/// {item}</span>
                    ))}
                    {items.map((item, i) => (
                        <span key={`dup-${i}`} className="mx-8">/// {item}</span>
                    ))}
                </div>
            </div>
        </div>
    );
});

interface IdentityCardProps {
    profile: ProfileData;
}

const IdentityCard = memo(function IdentityCard({ profile }: IdentityCardProps) {
    const currentYear = useMemo(() => new Date().getFullYear(), []);
    
    return (
        <div className="border-2 border-black dark:border-white bg-white dark:bg-[#111] p-6 brutalist-shadow relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 bg-black dark:bg-white text-white dark:text-black font-mono-tech text-[10px]">
                REF: {currentYear}-X
            </div>

            <div className="flex flex-col items-center text-center mt-4">
                <div className="relative w-40 h-40 mb-6 rounded-none border-2 border-black dark:border-white p-1 overflow-hidden">
                    <Avatar className="w-full h-full rounded-none grayscale group-hover:grayscale-0 transition-all duration-500">
                        <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                        <AvatarFallback className="rounded-none font-bold text-2xl bg-[#FFD700] text-black">
                            {profile.name.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="scan-line text-black dark:text-white pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tighter leading-none mb-2">
                    {profile.name}
                </h1>
                <div className="bg-black dark:bg-white text-white dark:text-black px-3 py-1 text-sm font-mono-tech font-bold uppercase transform -rotate-2 inline-block">
                    @{profile.username}
                </div>
            </div>
        </div>
    );
});

interface StatusModuleProps {
    onBooking: () => void;
}

const StatusModule = memo(function StatusModule({ onBooking }: StatusModuleProps) {
    return (
        <div className="border-2 border-black dark:border-white bg-[#FFD700] dark:bg-[#FFD700] text-black p-6 brutalist-shadow flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
                <Terminal className="w-6 h-6" />
                <ThemeToggle />
            </div>
            <div>
                <span className="font-mono-tech text-xs font-bold uppercase opacity-60 block mb-1">Status</span>
                <div className="text-xl font-bold uppercase flex items-center gap-2">
                    <span className="w-3 h-3 bg-black rounded-full animate-ping" />
                    Online / Working
                </div>
            </div>
        </div>
    );
});

interface BioModuleProps {
    bio: string;
}

const BioModule = memo(function BioModule({ bio }: BioModuleProps) {
    return (
        <div className="border-2 border-black dark:border-white bg-white dark:bg-[#111] p-6 brutalist-shadow">
            <h3 className="font-mono-tech text-xs font-bold uppercase mb-4 border-b-2 border-black dark:border-white pb-2 flex items-center gap-2">
                <Fingerprint className="w-4 h-4" /> Personnel Data
            </h3>
            <p className="font-mono-tech text-sm leading-relaxed opacity-80">
                {bio}
            </p>
        </div>
    );
});

interface LinkItemProps {
    link: Link;
    index: number;
}

const LinkItem = memo(function LinkItem({ link, index }: LinkItemProps) {
    return (
        <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative border-2 border-black dark:border-white bg-white dark:bg-[#111] p-6 brutalist-shadow-hover transition-all duration-200 flex items-center justify-between"
            aria-label={`Visit ${link.title}`}
        >
            <div className="flex flex-col z-10">
                <span className="font-mono-tech text-xs font-bold uppercase opacity-40 mb-1">
                    Index 0{index + 1}
                </span>
                <span className="text-2xl md:text-3xl font-bold uppercase group-hover:underline decoration-4 underline-offset-4 decoration-[#FFD700] transition-all">
                    {link.title}
                </span>
            </div>
            <div className="border-2 border-black dark:border-white bg-[#f0f0f0] dark:bg-[#222] w-12 h-12 flex items-center justify-center group-hover:bg-[#FFD700] group-hover:text-black transition-colors">
                <ArrowUpRight className="w-6 h-6" />
            </div>
        </a>
    );
});

interface SkillsModuleProps {
    skills: string[];
    children?: React.ReactNode;
}

const SkillsModule = memo(function SkillsModule({ skills, children }: SkillsModuleProps) {
    return (
        <div className="border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white p-6 brutalist-shadow">
            <h3 className="font-mono-tech text-xs font-bold uppercase mb-6 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Technical Proficiency
            </h3>
            <div className="flex flex-wrap gap-3 pb-6">
                {skills.map((skill, i) => (
                    <span 
                        key={i} 
                        className="px-3 py-1 border border-white/30 dark:border-black/30 font-mono-tech text-sm uppercase hover:bg-[#FFD700] hover:text-black hover:border-[#FFD700] transition-colors cursor-default"
                    >
                        {skill}
                    </span>
                ))}
            </div>
            {children}
        </div>
    );
});

// ==========================================
// CHAT TERMINAL COMPONENT - FIXED LAYOUT
// ==========================================

interface ChatTerminalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: ProfileData;
    onBookingIntent: () => void;
}

const ChatTerminal = memo(function ChatTerminal({ 
    isOpen, 
    onClose, 
    profile, 
    onBookingIntent 
}: ChatTerminalProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [isExpanded, setIsExpanded] = useState(false);

    // Auto-scroll to bottom on open
    useEffect(() => {
        if (isOpen && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div 
            className={`
                fixed z-40 flex flex-col brutalist-shadow animate-in slide-in-from-right-10 fade-in duration-300
                ${isExpanded 
                    ? 'inset-4 md:inset-10' 
                    : 'bottom-24 right-4 md:right-6 w-[calc(100vw-2rem)] md:w-[420px] h-[60vh] md:h-[550px]'
                }
            `}
            role="dialog"
            aria-label="Chat Terminal"
        >
            {/* Terminal Header - FIXED */}
            <div className="h-12 border-b-2 border-black dark:border-white bg-[#1a1a1a] flex items-center justify-between px-4 text-white shrink-0">
                <div className="flex items-center gap-3">
                    <Terminal className="w-4 h-4 text-[#FFD700]" />
                    <span className="font-mono-tech text-xs uppercase tracking-widest">Terminal_Uplink</span>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-2 hover:bg-white/10 transition-colors rounded"
                        aria-label={isExpanded ? "Collapse" : "Expand"}
                    >
                        <Maximize2 className="w-4 h-4" />
                    </button>
                    <div className="flex gap-1.5 ml-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full" />
                        <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                        <div className="w-3 h-3 bg-green-500 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Main Content Area - FLEX COLUMN */}
            <div className="flex-1 bg-black border-x-2 border-black dark:border-white flex flex-col overflow-hidden relative">
                {/* CRT Overlay Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none z-10 opacity-20" />
                
                {/* Messages Area - SCROLLABLE */}
                <div className="flex-1 overflow-y-auto chat-messages relative">
                    <WidgetThemeProvider themeName="vanguardarchive">
                        <div className="min-h-full flex flex-col">
                            <ChatInterface
                                username={profile.username}
                                userName={profile.name}
                                avatarUrl={profile.avatarUrl || undefined}
                                onBookingIntent={onBookingIntent}
                                transparent={true}
                                className="flex-1"
                            />
                            <div ref={messagesEndRef} />
                        </div>
                    </WidgetThemeProvider>
                </div>

                {/* Input Area - FIXED AT BOTTOM */}
                <div className="border-t-2 border-white/20 bg-[#111] p-4 shrink-0">
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Enter command..."
                                className="w-full bg-transparent border-2 border-white/30 text-white font-mono-tech text-sm px-4 py-3 focus:outline-none focus:border-[#FFD700] transition-colors placeholder:text-white/30"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        // Handle send
                                    }
                                }}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 font-mono-tech text-xs">_</span>
                        </div>
                        <button 
                            className="px-4 bg-[#FFD700] text-black border-2 border-[#FFD700] hover:bg-white transition-colors"
                            aria-label="Send message"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="mt-2 text-[9px] font-mono-tech text-white/40 uppercase tracking-wider text-center">
                        Press ENTER to transmit // ESC to cancel
                    </div>
                </div>
            </div>
        </div>
    );
});

// ==========================================
// MAIN COMPONENT
// ==========================================

interface VanguardArchiveProps {
    profile: ProfileData;
}

export function VanguardArchive({ profile }: VanguardArchiveProps) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    // Memoized callbacks
    const handleBookingOpen = useCallback(() => setShowBooking(true), []);
    const handleBookingClose = useCallback(() => setShowBooking(false), []);
    const toggleChat = useCallback(() => setIsChatOpen(prev => !prev), []);
    const closeChat = useCallback(() => setIsChatOpen(false), []);

    // Memoized link list
    const linkList = useMemo(() => 
        profile.links.map((link, i) => (
            <LinkItem key={`${link.url}-${i}`} link={link} index={i} />
        )),
        [profile.links]
    );

    // Handle booking intent from chat
    const handleBookingIntent = useCallback(() => {
        setIsChatOpen(false);
        setShowBooking(true);
    }, []);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{ __html: CSS_STYLES }} />

            <div 
                suppressHydrationWarning 
                className="min-h-screen w-full bg-[#f0f0f0] dark:bg-[#050505] text-black dark:text-[#e0e0e0] font-display selection:bg-[#FFD700] selection:text-black overflow-x-clip transition-colors duration-0"
            >
                {/* Background */}
                <div className="fixed inset-0 bg-millimetric pointer-events-none z-0 opacity-50" />

                {/* Ticker */}
                <Ticker items={TICKER_ITEMS} />

                {/* Main Grid Layout */}
                <div className="pt-20 pb-12 px-4 md:px-8 max-w-[1600px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column */}
                    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-12 lg:self-start">
                        <IdentityCard profile={profile} />
                        <StatusModule onBooking={handleBookingOpen} />
                        {profile.bio && <BioModule bio={profile.bio} />}
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-8 flex flex-col gap-8">
                        
                        {/* Headline */}
                        <div className="border-2 border-black dark:border-white bg-white dark:bg-[#111] p-8 md:p-12 brutalist-shadow">
                            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-[0.9] uppercase tracking-tight">
                                {profile.headline || "Building industrial strength digital solutions."}
                            </h2>
                            <div className="mt-8 flex gap-4">
                                <Button
                                    onClick={handleBookingOpen}
                                    className="rounded-none border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:opacity-80 transition-all h-12 px-8 font-mono-tech font-bold uppercase brutalist-shadow-hover"
                                >
                                    Initiate Protocol
                                </Button>
                                <div className="h-12 w-12 border-2 border-black dark:border-white flex items-center justify-center bg-transparent">
                                    <ScanBarcode className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        {/* Links */}
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-2 mb-2 opacity-50 font-mono-tech text-xs uppercase">
                                <Minus className="w-4 h-4" /> Access Logs (Links)
                            </div>
                            {linkList}
                        </div>

                        {/* Skills & Widgets */}
                        <SkillsModule skills={profile.skills}>
                            {profile.parsedWidgetSettings && (
                                <div className="mt-6 pt-6 border-t border-white/10 dark:border-black/10">
                                    <WidgetRenderer
                                        settings={profile.parsedWidgetSettings}
                                        products={profile.products || []}
                                        username={profile.username}
                                        spacing="lg"
                                        themeName="vanguardarchive"
                                    />
                                </div>
                            )}
                        </SkillsModule>
                    </div>
                </div>

                {/* Chat Toggle Button */}
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={toggleChat}
                        className={`
                            w-16 h-16 border-2 border-black dark:border-white brutalist-shadow transition-all duration-300 
                            flex items-center justify-center
                            ${isChatOpen 
                                ? 'translate-y-1 shadow-none bg-red-500 text-white border-red-500' 
                                : 'bg-[#FFD700] text-black hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)]'
                            }
                        `}
                        aria-label={isChatOpen ? "Close terminal" : "Open terminal"}
                        aria-expanded={isChatOpen}
                    >
                        {isChatOpen ? <Minus className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
                    </button>
                </div>

                {/* Chat Terminal - FIXED LAYOUT */}
                <ChatTerminal
                    isOpen={isChatOpen}
                    onClose={closeChat}
                    profile={profile}
                    onBookingIntent={handleBookingIntent}
                />

                {/* Modals */}
                <BookingModal
                    isOpen={showBooking}
                    onClose={handleBookingClose}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="bottom-6" />
            </div>
        </SessionProvider>
    );
}
