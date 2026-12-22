"use client";

import { useState, useMemo, useCallback, memo } from "react";
import { SessionProvider } from "next-auth/react";
import {
    ArrowUpRight,
    MessageSquare,
    X,
    Calendar,
    LayoutGrid,
    Globe,
    Sparkles
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product, ProfileData } from "@/lib/widget-types";
import { defaultWidgetSettings } from "@/lib/widget-types";

// ==========================================
// DRAWER TYPES
// ==========================================

interface Link {
    title: string;
    url: string;
    icon?: string;
}

type DrawerType = 'none' | 'chat' | 'widgets';

// ==========================================
// CONSTANTS & CONFIG
// ==========================================

const CSS_CONFIG = {
    fonts: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Inter:wght@200;300;400;500;600;700&display=swap');
    `,
    utilities: `
        .font-serif-display { font-family: 'Playfair Display', serif; }
        .font-sans-clean { font-family: 'Inter', sans-serif; }
        
        .bg-grain {
            background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
        }
        
        .premium-border {
            border: 1px solid rgba(255, 255, 255, 0.08);
            background: linear-gradient(145deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%);
            backdrop-filter: blur(12px);
        }
        
        .text-glow { text-shadow: 0 0 30px rgba(255,255,255,0.3); }
        
        .hover-reveal { 
            transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1); 
        }
        .hover-reveal:hover { 
            transform: translateY(-5px) scale(1.01); 
            border-color: rgba(255,255,255,0.2); 
        }
        
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
    `
} as const;

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Safely parses widget settings with error handling
 */
const parseWidgetSettings = (settingsJson?: string | null): WidgetSettings => {
    if (!settingsJson) return defaultWidgetSettings;

    try {
        const parsed = JSON.parse(settingsJson);
        return { ...defaultWidgetSettings, ...parsed };
    } catch (error) {
        console.error("Failed to parse widget settings:", error);
        return defaultWidgetSettings;
    }
};

// ==========================================
// SUB-COMPONENTS
// ==========================================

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
            className="premium-border group flex items-center justify-between p-6 rounded-3xl hover-reveal"
            aria-label={`Visit ${link.title}`}
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-white/10 group-hover:scale-110 transition-all duration-500">
                    <Globe className="w-5 h-5 text-o-zinc-500 group-hover:text-white transition-colors duration-300" />
                </div>
                <span className="text-sm font-medium text-o-zinc-300 group-hover:text-white transition-colors tracking-wide">
                    {link.title}
                </span>
            </div>
            <div className="flex items-center gap-3">
                <span className="text-[9px] font-bold text-o-zinc-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-4 group-hover:translate-x-0">
                    Explore
                </span>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4 text-o-zinc-600 group-hover:text-white transition-all duration-300 group-hover:rotate-45" />
                </div>
            </div>
        </a>
    );
});

interface ProfileHeaderProps {
    profile: ProfileData;
}

const ProfileHeader = memo(function ProfileHeader({ profile }: ProfileHeaderProps) {
    return (
        <section className="w-full text-center space-y-8 mb-20 animate-in fade-in zoom-in-95 duration-1000">
            <div className="relative inline-block group">
                <div className="absolute -inset-6 bg-gradient-to-tr from-o-violet-500/20 via-o-purple-500/10 to-o-emerald-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <Avatar className="w-36 h-36 md:w-48 md:h-48 border-[0.5px] border-white/20 shadow-2xl relative z-10 transition-all duration-700 group-hover:scale-[1.02] rounded-[2.5rem]">
                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                    <AvatarFallback className="bg-o-zinc-900 text-4xl font-serif-display italic rounded-[2.5rem]">
                        {profile.name.charAt(0)}
                    </AvatarFallback>
                </Avatar>
            </div>

            <div className="space-y-4">
                <h1 className="font-serif-display text-6xl md:text-8xl italic text-white tracking-tighter leading-none text-glow">
                    {profile.name}
                </h1>
                <div className="flex items-center justify-center gap-4">
                    <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-white/30" />
                    <p className="text-o-zinc-500 text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase">
                        {profile.headline || "Digital Curator & Architect"}
                    </p>
                    <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-white/30" />
                </div>
            </div>

            {profile.bio && (
                <div className="max-w-md mx-auto relative group px-6">
                    <div className="absolute inset-0 bg-white/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    <p className="relative text-o-zinc-400 text-sm md:text-base font-light leading-relaxed tracking-wide italic opacity-80 group-hover:opacity-100 transition-opacity duration-500">
                        "{profile.bio}"
                    </p>
                </div>
            )}
        </section>
    );
});

interface ActionButtonsProps {
    onBooking: () => void;
    onWidgets: () => void;
}

const ActionButtons = memo(function ActionButtons({ onBooking, onWidgets }: ActionButtonsProps) {
    return (
        <div className="flex flex-col sm:flex-row gap-5 w-full max-w-lg mb-20 animate-in slide-in-from-bottom-8 duration-1000 delay-200">
            <Button
                onClick={onBooking}
                className="flex-1 bg-white text-black hover:bg-o-zinc-100 h-16 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_20px_60px_rgba(255,255,255,0.2)] shadow-[0_10px_40px_rgba(255,255,255,0.1)]"
            >
                <Calendar className="w-4 h-4 mr-3" />
                Book Experience
            </Button>
            <Button
                onClick={onWidgets}
                className="flex-1 bg-white/5 border border-white/10 text-white hover:bg-white/10 h-16 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] gap-3 hover:border-white/40 transition-all duration-500 hover:scale-[1.03] backdrop-blur-xl group"
            >
                <LayoutGrid className="w-4 h-4 text-o-violet-400 group-hover:rotate-90 transition-transform duration-500" />
                Media Vault
            </Button>
        </div>
    );
});

// ==========================================
// DRAWER COMPONENTS
// ==========================================

interface WidgetsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    settings?: WidgetSettings | null;
    products: Product[];
    username: string;
}

const WidgetsDrawer = memo(function WidgetsDrawer({
    isOpen,
    onClose,
    settings,
    products,
    username
}: WidgetsDrawerProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-700"
                onClick={onClose}
                aria-hidden="true"
            />
            <div className="relative z-50 w-full md:w-[600px] lg:w-[700px] h-full bg-[#050505] border-l border-white/5 shadow-[-50px_0_100px_rgba(0,0,0,0.9)] animate-in slide-in-from-right duration-700 flex flex-col">

                {/* Header */}
                <div className="h-28 border-b border-white/5 flex items-end justify-between px-8 pb-6 bg-gradient-to-b from-[#0a0a0a] to-[#050505]">
                    <div className="space-y-2">
                        <h2 className="font-serif-display text-3xl md:text-4xl italic text-white leading-none">
                            Media Vault
                        </h2>
                        <p className="text-[10px] text-o-zinc-500 uppercase tracking-[0.3em] font-bold">
                            The Creative Archive
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="text-o-zinc-500 hover:text-white group h-12 w-12 rounded-full hover:bg-white/5"
                        aria-label="Close drawer"
                    >
                        <span className="sr-only">Dismiss</span>
                        <X className="w-5 h-5 transition-transform duration-500 group-hover:rotate-90" />
                    </Button>
                </div>

                {/* Content - ENHANCED GAP */}
                <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-12 scrollbar-hide bg-grain">
                    {settings && (
                        <div className="space-y-10">
                            <WidgetRenderer
                                settings={settings}
                                products={products}
                                username={username}
                                spacing="lg"
                                themeName="zenithpro"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

interface ChatDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    profile: ProfileData;
    onBookingIntent: () => void;
}

const ChatDrawer = memo(function ChatDrawer({
    isOpen,
    onClose,
    profile,
    onBookingIntent
}: ChatDrawerProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end items-end p-0 md:p-6 lg:p-10 pointer-events-none">
            <div
                className="pointer-events-auto w-full h-[85vh] md:h-[600px] md:w-[420px] lg:w-[450px] bg-[#050505]/95 border border-white/10 md:rounded-[32px] shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col animate-in slide-in-from-bottom-20 fade-in duration-500 backdrop-blur-2xl"
                role="dialog"
                aria-label="Chat interface"
            >
                {/* Header - COMPACT */}
                <div className="p-5 border-b border-white/5 bg-o-zinc-900/40 backdrop-blur-3xl flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Avatar className="w-10 h-10 border border-white/20 rounded-xl">
                                <AvatarImage src={profile.avatarUrl || ""} />
                                <AvatarFallback className="rounded-xl">{profile.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-o-emerald-500 rounded-full border-2 border-[#050505] animate-pulse" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-white tracking-wide uppercase">Concierge AI</span>
                            <span className="text-[9px] text-o-zinc-500 font-bold uppercase tracking-widest">Active Intelligence</span>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="h-10 w-10 rounded-full hover:bg-white/5"
                        aria-label="Close chat"
                    >
                        <X className="w-5 h-5 text-o-zinc-500" />
                    </Button>
                </div>

                {/* Content - SCROLLABLE */}
                <div className="flex-1 overflow-hidden relative bg-grain">
                    <WidgetThemeProvider themeName="zenithpro">
                        <ChatInterface
                            username={profile.username}
                            userName={profile.name}
                            avatarUrl={profile.avatarUrl || undefined}
                            onBookingIntent={onBookingIntent}
                            transparent={true}
                        />
                    </WidgetThemeProvider>
                </div>
            </div>
        </div>
    );
});

// ==========================================
// MAIN COMPONENT
// ==========================================

interface ZenithProProps {
    profile: ProfileData;
}

export function ZenithPro({ profile }: ZenithProProps) {
    const [showBooking, setShowBooking] = useState(false);
    const [activeDrawer, setActiveDrawer] = useState<DrawerType>('none');

    const widgetSettings = profile.parsedWidgetSettings || defaultWidgetSettings;

    const isLiveEnabled = useMemo(() =>
        profile.parsedWidgetSettings?.liveViewers?.enabled ?? false,
        [profile.parsedWidgetSettings]
    );

    // Callbacks
    const toggleDrawer = useCallback((drawer: Exclude<DrawerType, 'none'>) => {
        setActiveDrawer(prev => prev === drawer ? 'none' : drawer);
    }, []);

    const handleBookingOpen = useCallback(() => setShowBooking(true), []);
    const handleBookingClose = useCallback(() => setShowBooking(false), []);
    const handleDrawerClose = useCallback(() => setActiveDrawer('none'), []);

    const handleBookingIntent = useCallback(() => {
        setActiveDrawer('none');
        setShowBooking(true);
    }, []);

    // Memoized link list
    const linkList = useMemo(() =>
        profile.links.map((link, i) => (
            <LinkItem key={`${link.url}-${i}`} link={link} index={i} />
        )),
        [profile.links]
    );

    return (
        <SessionProvider>
            {/* Safe CSS Injection */}
            <style dangerouslySetInnerHTML={{ __html: CSS_CONFIG.fonts + CSS_CONFIG.utilities }} />

            <div
                suppressHydrationWarning
                className="min-h-screen w-full bg-[#030303] text-o-zinc-100 font-sans-clean selection:bg-white/20 selection:text-white overflow-x-clip"
            >
                {/* Background Effects */}
                <div className="fixed inset-0 bg-grain pointer-events-none z-0 mix-blend-overlay opacity-40" />
                <div className="fixed top-[-10%] left-[-5%] w-[1200px] h-[1200px] bg-o-indigo-900/10 rounded-full blur-[200px] pointer-events-none animate-pulse" />
                <div className="fixed bottom-[-10%] right-[-5%] w-[1000px] h-[1000px] bg-o-emerald-900/5 rounded-full blur-[180px] pointer-events-none" />

                {/* Navigation */}
                <nav className="fixed top-0 w-full z-40 px-6 md:px-8 py-6 md:py-8 flex justify-between items-center bg-gradient-to-b from-[#030303] via-[#030303]/80 to-transparent backdrop-blur-sm">
                    <div className="group flex items-center gap-4 cursor-pointer">
                        <div className="relative">
                            <div className="absolute inset-0 bg-white rounded-full blur-md opacity-20 group-hover:opacity-50 transition-all duration-700" />
                            <div className="w-2.5 h-2.5 bg-white rounded-full relative z-10 animate-float" />
                        </div>
                        <span className="text-[11px] font-black tracking-[0.5em] uppercase text-o-zinc-200 group-hover:text-white transition-colors">
                            ZENITH PRO
                        </span>
                    </div>
                    <div className="flex items-center gap-4 md:gap-6">
                        {isLiveEnabled && (
                            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border border-white/5 bg-white/5 backdrop-blur-sm">
                                <span className="w-2 h-2 bg-o-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-bold tracking-widest text-o-zinc-400 uppercase">Live Now</span>
                            </div>
                        )}
                        <ThemeToggle />
                    </div>
                </nav>

                {/* Main Content */}
                <main className="relative z-10 min-h-screen flex flex-col items-center justify-start px-6 max-w-2xl mx-auto pt-32 md:pt-40 pb-48">

                    <ProfileHeader profile={profile} />

                    <ActionButtons
                        onBooking={handleBookingOpen}
                        onWidgets={() => toggleDrawer('widgets')}
                    />

                    {/* Links - ENHANCED SPACING */}
                    <div className="w-full space-y-5 animate-in slide-in-from-bottom-12 duration-1000 delay-500">
                        {linkList}
                    </div>

                    {/* Footer */}
                    <footer className="mt-32 text-center space-y-4">
                        <div className="flex items-center justify-center gap-4 text-o-zinc-600">
                            <Sparkles className="w-3 h-3" />
                            <span className="text-[10px] uppercase tracking-[0.4em] font-medium">
                                Est. {new Date().getFullYear()}
                            </span>
                            <Sparkles className="w-3 h-3" />
                        </div>
                    </footer>
                </main>

                {/* Floating Chat Button */}
                <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-5 items-center">
                    <Button
                        onClick={() => toggleDrawer('chat')}
                        className={`h-14 w-14 md:h-16 md:w-16 rounded-2xl backdrop-blur-2xl transition-all duration-700 border shadow-lg ${activeDrawer === 'chat'
                            ? 'bg-white text-black border-white rotate-[360deg] shadow-[0_0_50px_rgba(255,255,255,0.4)]'
                            : 'bg-[#111]/90 text-white border-white/10 hover:border-white/50 hover:scale-110 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)]'
                            }`}
                        aria-label={activeDrawer === 'chat' ? 'Close chat' : 'Open chat'}
                        aria-expanded={activeDrawer === 'chat'}
                    >
                        {activeDrawer === 'chat' ? (
                            <X className="w-5 h-5 md:w-6 md:h-6" />
                        ) : (
                            <MessageSquare className="w-5 h-5 md:w-6 md:h-6" />
                        )}
                    </Button>
                </div>

                {/* Drawers */}
                <WidgetsDrawer
                    isOpen={activeDrawer === 'widgets'}
                    onClose={handleDrawerClose}
                    settings={profile.parsedWidgetSettings}
                    products={profile.products || []}
                    username={profile.username}
                />

                <ChatDrawer
                    isOpen={activeDrawer === 'chat'}
                    onClose={handleDrawerClose}
                    profile={profile}
                    onBookingIntent={handleBookingIntent}
                />

                <BookingModal
                    isOpen={showBooking}
                    onClose={handleBookingClose}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />

                <Branding left className="bottom-8" />
            </div>
        </SessionProvider>
    );
}
