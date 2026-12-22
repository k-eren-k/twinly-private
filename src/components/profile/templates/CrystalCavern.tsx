"use client";

import React, { useState, useCallback, memo, useEffect, useRef } from "react";
import { SessionProvider } from "next-auth/react";
import {
  MessageSquare, X, Network, Database, Terminal,
  ExternalLink, Layers, Activity, Zap, Crosshair, Wifi,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface Link { title: string; url: string; icon?: string; }

export interface ProfileData {
  name: string; username: string; headline: string | null; bio: string | null;
  avatarUrl: string | null; links: Link[]; skills: string[];
  theme?: string; parsedWidgetSettings?: WidgetSettings; products?: Product[];
}

// ── Magnetic effect hook ─────────────────────────────────────────
const useMagneticEffect = (strength: number = 20) => {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    requestAnimationFrame(() => {
      if (ref.current)
        ref.current.style.transform = `translate(${x / strength}px, ${y / strength}px)`;
    });
  }, [strength]);

  const handleMouseLeave = useCallback(() => {
    requestAnimationFrame(() => {
      if (ref.current) ref.current.style.transform = `translate(0px, 0px)`;
    });
  }, []);

  return { ref, onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

// ── Glitch text ──────────────────────────────────────────────────
type GlitchTextProps<C extends React.ElementType> = {
  text: string; as?: C; className?: string;
} & Omit<React.ComponentPropsWithoutRef<C>, "text" | "as" | "className">;

const GlitchText = memo(<C extends React.ElementType = "span">({
  text, as, className = "", ...props
}: GlitchTextProps<C>) => {
  const Component = (as || "span") as React.ElementType;
  const [displayText, setDisplayText] = useState(text);
  const isAnimating = useRef(false);

  const triggerGlitch = useCallback((duration = 400) => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let iterations = 0;
    const maxIterations = duration / 30;
    const interval = setInterval(() => {
      setDisplayText(
        text.split("").map((char, i) => {
          if (char === " ") return " ";
          if (i < (iterations / maxIterations) * text.length) return text[i];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("")
      );
      if (iterations >= maxIterations) {
        clearInterval(interval);
        setDisplayText(text);
        isAnimating.current = false;
      }
      iterations++;
    }, 30);
  }, [text]);

  useEffect(() => { triggerGlitch(600); }, [triggerGlitch]);

  return (
    <Component className={className} onMouseEnter={() => triggerGlitch(300)} {...props}>
      {displayText}
    </Component>
  );
}) as <C extends React.ElementType = "span">(props: GlitchTextProps<C>) => React.ReactElement;
(GlitchText as any).displayName = "GlitchText";

// ── Live clock ───────────────────────────────────────────────────
const LiveClock = memo(() => {
  const [time, setTime] = useState("");
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setTime(
        `${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}:${d.getSeconds().toString().padStart(2,"0")}.${Math.floor(d.getMilliseconds()/100)}`
      );
    }, 100);
    return () => clearInterval(timer);
  }, []);
  return <span className="font-mono text-cyan-400 tracking-[0.2em]">{time}</span>;
});
LiveClock.displayName = "LiveClock";

// ── Main component ───────────────────────────────────────────────
export function CrystalCavern({ profile }: { profile: ProfileData }) {
  const [showBooking, setShowBooking] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const magnetBtn = useMagneticEffect(15);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return;
    requestAnimationFrame(() => {
      containerRef.current?.style.setProperty("--cursor-x", `${e.clientX}px`);
      containerRef.current?.style.setProperty("--cursor-y", `${e.clientY}px`);
    });
  }, []);

  const toggleChat = useCallback(() => setIsChatOpen(p => !p), []);

  // HATA: Math.random() skill kartlarında SSR/CSR uyumsuzluğu yaratıyordu
  // Düzeltme: hex code'lar sabit index tabanlı üretildi
  const skillHex = useCallback((i: number) =>
    ((i * 0x1a3f7 + 0xb4e2) & 0xffff).toString(16).padStart(4, "0").toUpperCase()
  , []);

  return (
    <SessionProvider>
      <style dangerouslySetInnerHTML={{ __html: `
        /* ── CHAT LAYOUT FIX ──────────────────────────────────────
           aside içindeki ChatInterface mesaj scroll + input sabit
        ─────────────────────────────────────────────────────────── */
        .cc-chat-body { display:flex; flex-direction:column; height:100%; min-height:0; }
        .cc-chat-body > div { display:flex !important; flex-direction:column !important; height:100% !important; min-height:0 !important; }
        .cc-chat-body > div > div:first-child { flex:1 1 0% !important; min-height:0 !important; overflow-y:auto !important; scrollbar-width:none !important; }
        .cc-chat-body > div > div:first-child::-webkit-scrollbar { display:none; }
        .cc-chat-body > div > div:last-child { flex-shrink:0 !important; }
      `}} />

      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="min-h-screen w-full text-o-slate-300 font-sans selection:bg-cyan-500/30 relative overflow-hidden flex flex-col bg-[#050914]"
        style={{
          backgroundImage: `
            radial-gradient(circle 800px at var(--cursor-x, 50vw) var(--cursor-y, 50vh), rgba(0,229,255,0.08), transparent 40%),
            linear-gradient(rgba(0,229,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 32px 32px, 32px 32px",
        }}
      >
        {/* CRT scanlines */}
        <div className="pointer-events-none fixed inset-0 z-[100] mix-blend-overlay opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px]" />

        {/* TOP HUD */}
        <header className="fixed top-0 left-0 w-full z-40 h-14 border-b border-cyan-900/30 bg-[#050914]/60 backdrop-blur-xl flex items-center justify-between px-6 font-mono text-[11px] text-cyan-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2 text-cyan-400 font-bold tracking-[0.3em] uppercase">
              <Wifi className="w-4 h-4 animate-pulse" /> Nexus_Uplink
            </span>
            <div className="hidden md:flex items-center gap-3 px-3 py-1 bg-cyan-950/30 border border-cyan-800/50 rounded-sm">
              <span className="opacity-50 uppercase">Target:</span>
              <GlitchText text={profile.username.toUpperCase()} className="text-cyan-100" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 text-o-emerald-400">
              <div className="w-2 h-2 bg-o-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              SECURE
            </div>
            <LiveClock />
          </div>
        </header>

        {/* MAIN GRID */}
        <main className="relative z-10 pt-32 pb-32 px-4 lg:px-12 max-w-[1600px] mx-auto w-full flex-1 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-16">

            {/* LEFT — Identity */}
            <section className="xl:col-span-4 flex flex-col gap-10">

              {/* Avatar */}
              <div className="relative self-center xl:self-start w-full max-w-[300px] group">
                <svg className="absolute -inset-8 w-[calc(100%+4rem)] h-[calc(100%+4rem)] animate-[spin_60s_linear_infinite] opacity-10 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="48" fill="none" stroke="#22d3ee" strokeWidth="0.5" strokeDasharray="4 8" />
                  <path d="M50 2 L50 6 M50 94 L50 98 M2 50 L6 50 M94 50 L98 50" stroke="#22d3ee" strokeWidth="1" />
                </svg>
                <div className="relative aspect-square p-2 bg-o-slate-950/80 backdrop-blur-md rounded-full border border-cyan-900/50 shadow-[0_0_30px_rgba(6,182,212,0.1)] group-hover:shadow-[0_0_40px_rgba(6,182,212,0.2)] transition-shadow duration-500 flex items-center justify-center z-10">
                  <Avatar className="w-full h-full rounded-full ring-1 ring-cyan-800/50 bg-[#050914]">
                    <AvatarImage src={profile.avatarUrl || ""} alt={profile.name}
                      className="object-cover opacity-90 saturate-50 group-hover:saturate-100 transition-all duration-700 mix-blend-screen" />
                    <AvatarFallback className="bg-[#050914] text-cyan-400 text-6xl font-light">
                      {profile.name ? profile.name.substring(0, 2).toUpperCase() : "??"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>

              {/* Identity */}
              <div className="text-center xl:text-left z-10">
                <div className="flex items-center justify-center xl:justify-start gap-2 mb-4 text-cyan-500 font-mono text-[11px] uppercase">
                  <Crosshair className="w-3 h-3" /> Subject_Located
                </div>
                <GlitchText
                  as="h1" text={profile.name}
                  className="text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4 block"
                />
                <div className="inline-flex items-center gap-4 bg-gradient-to-r from-cyan-950/30 to-transparent border-l-2 border-cyan-500 pl-4 py-2">
                  <GlitchText
                    as="h2" text={profile.headline || "Unknown Variable"}
                    className="text-cyan-400 font-mono text-sm tracking-[0.1em]"
                  />
                </div>
              </div>

              {/* Magnetic CTA */}
              <div className="relative z-20 flex justify-center xl:justify-start pt-2">
                <button
                  {...magnetBtn}
                  onClick={() => setShowBooking(true)}
                  className="w-full max-w-[300px] bg-[#050914]/80 backdrop-blur-sm border border-cyan-700/50 hover:border-cyan-400 hover:bg-cyan-950/40 text-cyan-50 h-14 uppercase tracking-[0.2em] text-xs flex justify-between items-center px-6 transition-all duration-300 rounded-sm shadow-[0_0_15px_rgba(6,182,212,0.05)] hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]"
                  style={{ willChange: "transform" }}
                >
                  <span className="flex items-center gap-3">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    Initiate Connection
                  </span>
                  <span className="font-mono text-cyan-500">&gt;&gt;</span>
                </button>
              </div>
            </section>

            {/* RIGHT — Data */}
            <section className="xl:col-span-8 flex flex-col gap-14 z-10">

              {/* Bio */}
              {profile.bio && (
                <div>
                  <div className="flex items-center gap-4 mb-5 opacity-80">
                    <Terminal className="w-4 h-4 text-cyan-500" />
                    <span className="font-mono text-xs font-semibold text-cyan-100 tracking-[0.15em] uppercase">Memory_Bank</span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-900/50 to-transparent" />
                  </div>
                  <div className="bg-o-slate-900/40 backdrop-blur-md border border-cyan-900/30 p-8 pl-10 rounded-sm hover:border-cyan-800/60 transition-colors relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500/50 to-transparent" />
                    <p className="font-mono text-sm leading-relaxed text-o-slate-300">
                      <span className="text-cyan-600/80 block mb-4 select-none">&gt; cat user_profile.bin</span>
                      {profile.bio}
                      <span className="inline-block w-2 h-4 bg-cyan-400 align-middle ml-2 animate-pulse" />
                    </p>
                  </div>
                </div>
              )}

              {/* Skills */}
              {profile.skills?.length > 0 && (
                <div>
                  <div className="flex items-center gap-4 mb-5 opacity-80">
                    <Database className="w-4 h-4 text-cyan-500" />
                    <span className="font-mono text-xs font-semibold text-cyan-100 tracking-[0.15em] uppercase">Parameters</span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-900/50 to-transparent" />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {profile.skills.map((skill, i) => (
                      <div key={i}
                        className="bg-o-slate-900/30 border border-cyan-900/20 p-4 flex flex-col items-center justify-center text-center gap-1 group cursor-crosshair hover:bg-cyan-950/30 hover:border-cyan-800/50 transition-all rounded-sm">
                        {/* HATA: Math.random() → SSR uyumsuzluğu — sabit index-based hex */}
                        <span className="text-[9px] font-mono text-cyan-700 group-hover:text-cyan-400 transition-colors">
                          0x{skillHex(i)}
                        </span>
                        <span className="text-xs text-o-slate-300 group-hover:text-cyan-50 tracking-wider transition-colors">
                          {skill}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              {profile.links?.length > 0 && (
                <div>
                  <div className="flex items-center gap-4 mb-5 opacity-80">
                    <Network className="w-4 h-4 text-cyan-500" />
                    <span className="font-mono text-xs font-semibold text-cyan-100 tracking-[0.15em] uppercase">Routing</span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-900/50 to-transparent" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {profile.links.map((link, i) => (
                      <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                        className="bg-o-slate-900/40 border border-cyan-900/30 p-5 group flex items-center gap-5 hover:bg-cyan-950/40 hover:border-cyan-700/50 transition-all rounded-sm">
                        <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-[#050914] border border-cyan-900/50 group-hover:border-cyan-500 transition-colors rounded-sm">
                          <ExternalLink className="w-4 h-4 text-cyan-600 group-hover:text-cyan-400 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-o-slate-200 group-hover:text-cyan-300 text-sm tracking-wide block truncate transition-colors">
                            {link.title}
                          </span>
                          <p className="font-mono text-[10px] text-o-slate-500 truncate mt-1 group-hover:text-cyan-600 transition-colors">
                            {link.url.replace(/(^\w+:|^)\/\//, "")}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Widgets */}
              {profile.parsedWidgetSettings && (
                <div>
                  <div className="flex items-center gap-4 mb-5 opacity-80">
                    <Layers className="w-4 h-4 text-cyan-500" />
                    <span className="font-mono text-xs font-semibold text-cyan-100 tracking-[0.15em] uppercase">Subsystems</span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-cyan-900/50 to-transparent" />
                  </div>
                  <div className="bg-o-slate-900/30 border border-cyan-900/30 p-6 md:p-8 rounded-sm">
                    <WidgetRenderer
                      settings={profile.parsedWidgetSettings}
                      products={profile.products || []}
                      username={profile.username}
                      spacing="md"
                      themeName="crystalcavern"
                    />
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>

        {/* CHAT FAB */}
        <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3 font-mono">
          <div className="bg-[#050914]/80 border border-cyan-900/40 px-3 py-1 text-[9px] text-cyan-600 tracking-widest backdrop-blur-md rounded-sm uppercase">
            Comm_Port
          </div>
          <button
            onClick={toggleChat}
            aria-label={isChatOpen ? "Close chat" : "Open secure chat"}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
              isChatOpen
                ? "bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                : "bg-[#050914]/90 border-cyan-800 text-cyan-500 hover:border-cyan-400 hover:text-cyan-300 backdrop-blur-md"
            }`}
          >
            {isChatOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
          </button>
        </div>

        {/* ═══════════════════════════════════════════════════════
            CHAT PANEL
            Mobil  : bottom-0, full width, h-[80vh]
            Desktop: bottom-28, right-[100px], w-[420px], h-[650px]
            Yapı   : header (flex-shrink-0) + body (flex-1 min-h-0)
        ═══════════════════════════════════════════════════════ */}
        {isChatOpen && (
          <>
            {/* Mobile backdrop */}
            <div
              className="fixed inset-0 z-40 bg-[#050914]/80 backdrop-blur-sm md:hidden"
              onClick={toggleChat}
            />

            {/* Panel */}
            <aside className="fixed z-50 flex flex-col overflow-hidden
              animate-in slide-in-from-bottom-8 fade-in duration-300
              bottom-0 left-0 right-0 h-[80vh] rounded-t-none
              md:bottom-28 md:right-[100px] md:left-auto md:w-[420px] md:h-[650px] md:rounded-sm
              bg-o-slate-950/90 backdrop-blur-xl
              border border-cyan-800/40
              shadow-[0_10px_40px_rgba(0,0,0,0.5)]
            ">
              {/* Header — flex-shrink-0 */}
              <div className="flex-shrink-0 h-14 border-b border-cyan-900/40 flex items-center px-5 justify-between font-mono text-[11px] text-cyan-400 bg-cyan-950/20">
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="tracking-[0.15em] font-semibold uppercase">Uplink_Established</span>
                </div>
                <button onClick={toggleChat} className="text-cyan-600 hover:text-cyan-300 p-2 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat body — flex-1 min-h-0 */}
              {/* HATA: flex-1 overflow-hidden → chat scroll etmiyordu */}
              <div className="flex-1 min-h-0 cc-chat-body">
                <WidgetThemeProvider themeName="crystalcavern">
                  <ChatInterface
                    username={profile.username}
                    userName={profile.name}
                    avatarUrl={profile.avatarUrl || undefined}
                    onBookingIntent={() => { toggleChat(); setShowBooking(true); }}
                    transparent={true}
                  />
                </WidgetThemeProvider>
              </div>
            </aside>
          </>
        )}

        <BookingModal
          isOpen={showBooking}
          onClose={() => setShowBooking(false)}
          hostUsername={profile.username}
          hostName={profile.name}
        />

        {/* HATA: Branding'e `left` prop'u yoktu → className ile konumlandırıldı */}
        <div className="fixed bottom-8 left-6 z-20">
          <Branding className="opacity-30 hover:opacity-100 transition-opacity duration-500 mix-blend-screen grayscale hover:grayscale-0" />
        </div>
      </div>
    </SessionProvider>
  );
}
