"use client";

import React, { useState, useEffect, useMemo, memo, useCallback, useRef } from "react";
import { SessionProvider } from "next-auth/react";
import {
  Github, Music, ExternalLink, Share2, MessageCircle, Sparkles,
  ArrowUpRight, Zap, Fingerprint, Boxes, X, Command, Orbit,
  Cpu, Globe, type LucideIcon
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product, ProfileData } from "@/lib/widget-types";

// --- HELPERS ---
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

// --- COMPONENTS ---

// 1. Mouse Follow Glow Effect
const GlowEffect = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-500 opacity-40"
      style={{
        background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(99, 102, 241, 0.15), transparent 80%)`
      }}
    />
  );
};

// 2. Ultra-Modern Bento Card
const BentoCard = memo(({ children, className = "", onClick, noPadding = false }: {
  children: React.ReactNode,
  className?: string,
  onClick?: () => void,
  noPadding?: boolean
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-[2.5rem] border border-white/10 dark:border-white/5",
        "bg-white/40 dark:bg-black/40 backdrop-blur-[32px] backdrop-saturate-150",
        "transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-o-indigo-500/10",
        onClick ? "cursor-pointer active:scale-95" : "",
        noPadding ? "" : "p-8 md:p-10",
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="relative z-10">{children}</div>
    </div>
  );
});
BentoCard.displayName = "BentoCard";

// 3. Technical Label
const TechTag = ({ icon: Icon, text }: { icon: LucideIcon, text: string }) => (
  <div className="flex items-center gap-2 mb-6 font-mono text-[10px] uppercase tracking-[0.2em] text-o-indigo-600 dark:text-o-indigo-400/80">
    <div className="p-1 rounded bg-o-indigo-500/10"><Icon className="w-3 h-3" /></div>
    <span>{text}</span>
  </div>
);

// --- MAIN ARCHITECTURE ---

export function AuraMesh({ profile }: { profile: ProfileData }) {
  const [showBooking, setShowBooking] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const toggleChat = useCallback(() => setIsChatOpen(prev => !prev), []);

  if (!mounted) return null;

  return (
    <SessionProvider>
      <div className="h-screen w-full bg-[#F8F9FB] dark:bg-[#020203] text-o-zinc-900 dark:text-o-zinc-100 font-sans selection:bg-o-indigo-500/30 overflow-hidden relative">

        <GlowEffect />

        {/* --- DYNAMIC BACKGROUND --- */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-o-indigo-500/10 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-o-fuchsia-500/10 blur-[120px] rounded-full" />
          <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] mix-blend-overlay" />
        </div>

        {/* --- NAV --- */}
        <header className="fixed top-0 left-0 z-50 w-full px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-full glass-pill border border-white/20 bg-white/20 dark:bg-black/20 backdrop-blur-xl">
            <Orbit className="w-4 h-4 text-o-indigo-500 animate-spin-slow" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Aura.OS_v2</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex gap-4 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold uppercase tracking-widest text-o-zinc-400">
              <span className="flex items-center gap-2"><Cpu className="w-3 h-3" /> Core: Stable</span>
              <span className="flex items-center gap-2"><Globe className="w-3 h-3" /> Node: Global</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* --- MAIN LAYOUT (Scrollable) --- */}
        <main className="h-full w-full overflow-y-auto overflow-x-hidden pt-32 pb-24 px-6 void-scroll relative z-10">
          <div className="max-w-[1300px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">

            {/* HERO SECTION */}
            <BentoCard className="md:col-span-8 flex flex-col justify-between min-h-[460px]">
              <TechTag icon={Fingerprint} text={`Identity_Protocol // ${profile.username}`} />
              <div className="flex flex-col md:flex-row items-center md:items-start gap-10">
                <div className="relative shrink-0">
                  <div className="absolute -inset-4 bg-o-indigo-500/20 rounded-full blur-2xl animate-pulse" />
                  <Avatar className="w-32 h-32 md:w-44 md:h-44 border-[6px] border-white/50 dark:border-white/5 shadow-2xl">
                    <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                    <AvatarFallback className="text-4xl font-black bg-o-indigo-500 text-white">{profile.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="text-center md:text-left">
                  <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-o-zinc-900 to-o-zinc-500 dark:from-white dark:to-o-zinc-500 leading-[0.9]">
                    {profile.name}
                  </h1>
                  <p className="text-xl md:text-2xl font-medium opacity-60 dark:text-o-zinc-300 max-w-xl">
                    {profile.headline}
                  </p>
                </div>
              </div>
              <div className="mt-8 flex items-center gap-3">
                <div className="px-4 py-2 rounded-full bg-o-emerald-500/10 border border-o-emerald-500/20 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-o-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-o-emerald-600 dark:text-o-emerald-400">Available for handshake</span>
                </div>
              </div>
            </BentoCard>

            {/* BIO & QUICK ACTION */}
            <div className="md:col-span-4 flex flex-col gap-6">
              <BentoCard className="flex-1 flex flex-col justify-center">
                <TechTag icon={Command} text="Kernel_Bio" />
                <p className="text-lg font-medium leading-relaxed opacity-70">
                  {profile.bio || "Crafting fluid digital experiences at the intersection of design and deep-tech."}
                </p>
              </BentoCard>

              <BentoCard
                onClick={() => setShowBooking(true)}
                className="bg-o-indigo-600 dark:bg-o-indigo-500 !border-none group text-white h-40 flex items-center justify-between"
              >
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter">Start Project</h3>
                  <p className="text-xs font-bold opacity-60 uppercase tracking-widest">Init collaboration_uplink</p>
                </div>
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center group-hover:rotate-45 transition-transform duration-500">
                  <ArrowUpRight className="w-8 h-8" />
                </div>
              </BentoCard>
            </div>

            {/* LINKS GRID */}
            <BentoCard className="md:col-span-12">
              <TechTag icon={Orbit} text="Network_Nodes" />
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {profile.links.map((link, i) => (
                  <a key={i} href={link.url} target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-4 p-6 rounded-3xl bg-white/5 border border-white/5 hover:bg-o-indigo-500 transition-all duration-300">
                    <div className="p-4 rounded-2xl bg-o-zinc-100 dark:bg-white/5 group-hover:bg-white group-hover:text-o-indigo-600 transition-colors">
                      <ExternalLink className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100 group-hover:text-white">{link.title}</span>
                  </a>
                ))}
              </div>
            </BentoCard>

            {/* WIDGETS */}
            {profile.parsedWidgetSettings && (
              <div className="md:col-span-12">
                <WidgetRenderer
                  settings={profile.parsedWidgetSettings}
                  products={profile.products || []}
                  username={profile.username}
                  spacing="lg"
                  themeName="auramesh"
                />
              </div>
            )}
          </div>
        </main>

        {/* --- CHAT OVERLAY --- */}
        <div className={cn(
          "fixed inset-0 z-[120] flex items-center justify-center p-6 md:p-12 transition-all duration-700 backdrop-blur-sm bg-black/20",
          isChatOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}>
          <div className={cn(
            "w-full max-w-4xl h-full max-h-[700px] glass-panel rounded-[3rem] border border-white/10 overflow-hidden flex flex-col transition-all duration-700",
            isChatOpen ? "scale-100 translate-y-0" : "scale-90 translate-y-12"
          )}>
            <div className="h-20 shrink-0 px-8 flex items-center justify-between border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-o-indigo-500 rounded-full animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest opacity-60">Luminal_Assistant_v2</span>
              </div>
              <button onClick={toggleChat} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X /></button>
            </div>
            <div className="flex-1 relative min-h-0 bg-transparent flex flex-col overflow-hidden">
              <WidgetThemeProvider themeName="auramesh">
                <ChatInterface
                  username={profile.username}
                  userName={profile.name}
                  avatarUrl={profile.avatarUrl || undefined}
                  onBookingIntent={() => { setShowBooking(true); setIsChatOpen(false); }}
                  transparent={true}
                />
              </WidgetThemeProvider>
            </div>
          </div>
        </div>

        {/* --- DOCK / FLOATING ACTIONS --- */}
        <div className={cn(
          "fixed bottom-8 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-3 p-3 glass-pill rounded-full border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-2xl shadow-2xl transition-all duration-500",
          isChatOpen ? "opacity-0 translate-y-10 pointer-events-none" : "opacity-100 translate-y-0 pointer-events-auto"
        )}>
          <button onClick={toggleChat} className="h-14 px-6 rounded-full bg-o-indigo-600 text-white font-bold flex items-center gap-3 hover:scale-105 transition-transform">
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs uppercase tracking-widest hidden md:block">Neural_Chat</span>
          </button>
        </div>

        {/* Branding - Hide when chat is open */}
        <div className={cn("transition-all duration-500", isChatOpen ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto")}>
          <Branding left />
        </div>

        <BookingModal
          isOpen={showBooking}
          onClose={() => setShowBooking(false)}
          hostUsername={profile.username}
          hostName={profile.name}
        />

        <style jsx global>{`
          .glass-pill { box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.07); }
          .glass-panel { background: rgba(10, 10, 10, 0.8); }
          .animate-spin-slow { animation: spin 12s linear infinite; }
          .void-scroll::-webkit-scrollbar { width: 4px; }
          .void-scroll::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.2); border-radius: 10px; }
        `}</style>
      </div>
    </SessionProvider>
  );
}
