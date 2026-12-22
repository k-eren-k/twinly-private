"use client";

import React, { useState, useCallback, memo } from "react";
import { SessionProvider } from "next-auth/react";
import {
  Github, Music, ExternalLink, Sparkles, Share2,
  Terminal, Cpu, Activity, Code2, Folder, FileCode, Monitor
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  readonly parsedWidgetSettings?: WidgetSettings;
  readonly products?: Product[];
}

interface BlockPixelProps {
  readonly profile: ProfileData;
}

// --- CONSTANTS ---
const THEMES: Record<string, { accent: string; glow: string }> = {
  blue: { accent: "text-blue-400", glow: "shadow-blue-500/20" },
  purple: { accent: "text-o-purple-400", glow: "shadow-o-purple-500/20" },
  green: { accent: "text-o-emerald-400", glow: "shadow-o-emerald-500/20" },
  orange: { accent: "text-orange-400", glow: "shadow-orange-500/20" },
  zinc: { accent: "text-white", glow: "shadow-white/10" },
};

// --- UTILITIES ---
const getLinkIcon = (title: string): React.ReactNode => {
  const lowerTitle = (title || '').toLowerCase();
  if (lowerTitle.includes('github')) return <Github className="w-4 h-4" aria-hidden="true" />;
  if (lowerTitle.includes('spotify') || lowerTitle.includes('music')) return <Music className="w-4 h-4" aria-hidden="true" />;
  if (lowerTitle.includes('twitter') || lowerTitle.includes('x.com')) return <Share2 className="w-4 h-4" aria-hidden="true" />;
  return <ExternalLink className="w-4 h-4" aria-hidden="true" />;
};

// --- SUB-COMPONENTS ---
const IdeStyles = memo(() => (
  <style dangerouslySetInnerHTML={{
    __html: `
      @keyframes scanline {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(100%); }
      }
      .bg-scanline {
        background: linear-gradient(to bottom, transparent 50%, rgba(0, 0, 0, 0.5) 51%);
        background-size: 100% 3px;
      }
      .animate-scan {
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.03), transparent);
        animation: scanline 8s linear infinite;
        pointer-events: none;
      }
      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: #555; }
    `
  }} />
));
IdeStyles.displayName = 'IdeStyles';

const IdeStatusBar: React.FC = memo(() => (
  <div className="h-7 bg-[#007acc] md:bg-[#0a0a0a] md:border-t md:border-white/5 flex items-center justify-between px-4 text-[10px] font-mono text-white/90 md:text-white/50 shrink-0">
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5">
        <Monitor className="w-3 h-3" />
        <span>Ready</span>
      </div>
      <span className="hidden md:inline">0 errors</span>
    </div>
    <div className="flex items-center gap-4">
      <span>Ln 10, Col 1</span>
      <span>UTF-8</span>
      <span>TypeScript</span>
    </div>
  </div>
));
IdeStatusBar.displayName = 'IdeStatusBar';

// --- MAIN COMPONENT ---
export const BlockPixel: React.FC<BlockPixelProps> = ({ profile }) => {
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);

  const theme = THEMES[profile.theme || "blue"] || THEMES.blue;

  const handleBookingOpen = useCallback(() => setIsBookingOpen(true), []);
  const handleBookingClose = useCallback(() => setIsBookingOpen(false), []);

  const handleConfigClick = useCallback((e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ' ') return;
    console.log("Config opened");
  }, []);

  return (
    <SessionProvider>
      <IdeStyles />

      <div
        suppressHydrationWarning
        /* h-screen yerine h-[100dvh] kullanarak dinamik görünüm bozulmalarını engelledik */
        className="relative h-[100dvh] w-full overflow-hidden bg-[#050505] font-sans text-o-zinc-300 flex flex-col selection:bg-blue-500/30 color-scheme-dark"
      >
        {/* BACKGROUND LAYERS */}
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:20px_20px]" />

          <div className="animate-scan" />
        </div>

        {/* HEADER */}
        <header className="h-12 shrink-0 z-50 flex items-center justify-between px-6 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <Terminal className={`w-4 h-4 ${theme.accent}`} aria-hidden="true" />
            <span className="text-xs font-mono font-bold uppercase text-white/60 tracking-wider">
              Dev_OS <span className="text-white/20">::</span> v3.0
            </span>
          </div>
          <ThemeToggle />
        </header>

        {/* MAIN CONTENT */}
        {/* min-h-0 eklendi: Grid'in içeriği taşırmasını önler */}
        <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden relative z-10 min-h-0">

          {/* LEFT SIDEBAR */}
          <aside className="lg:col-span-4 h-full border-r border-white/5 bg-black/40 backdrop-blur-sm flex flex-col overflow-hidden relative">
            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
              <div className="p-6 flex flex-col gap-5 min-h-max">

                {/* IDENTITY BLOCK */}
                <section className="p-5 bg-[#111111]/80 border border-white/10 rounded-xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
                  <div className="flex items-center gap-5">
                    <div className="relative shrink-0">
                      <Avatar className={`w-20 h-20 rounded-xl border-2 border-white/10 ${theme.glow}`}>
                        <AvatarImage src={profile.avatarUrl || ""} alt={`${profile.name} profile picture`} className="object-cover" />
                        <AvatarFallback className="rounded-xl bg-o-zinc-900 text-white text-2xl font-mono">
                          {profile.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 bg-black border border-white/10 rounded flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-o-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[9px] font-mono text-o-emerald-500">ON</span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h1 className="text-xl font-bold text-white tracking-tight truncate">{profile.name}</h1>
                      <p className="text-xs font-mono text-white/50 truncate mb-1">UID: {profile.username}</p>
                      {profile.headline && (
                        <div className="px-2 py-1 bg-black/50 border border-white/5 rounded text-[10px] text-o-zinc-300 leading-tight line-clamp-2">
                          <span className={`${theme.accent} mr-1`}>&gt;</span>
                          {profile.headline}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* STATS & BIO */}
                <section className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-white/40 mb-1">
                      <Activity className="w-3.5 h-3.5" aria-hidden="true" /> Uptime
                    </div>
                    <p className="text-base font-mono text-white">99.9%</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-white/40 mb-1">
                      <Cpu className="w-3.5 h-3.5" aria-hidden="true" /> Stack
                    </div>
                    <p className="text-base font-mono text-white">Fullstack</p>
                  </div>

                  {profile.bio && (
                    <div className="col-span-2 p-4 bg-white/5 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-white/40 mb-2">
                        <Code2 className="w-3.5 h-3.5" aria-hidden="true" /> bio.md
                      </div>
                      <p className="text-xs text-o-zinc-400 font-mono leading-relaxed">
                        {profile.bio}
                      </p>
                    </div>
                  )}
                </section>

                {/* LINKS */}
                <section>
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-white/30 mb-2.5 px-1">
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" /> External_Nodes
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {profile.links.map((link, index) => (
                      <a
                        key={`link-${index}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${link.title}`}
                        className="group flex flex-col items-center justify-center p-2.5 bg-black/40 border border-white/5 hover:border-white/20 hover:bg-white/10 rounded-lg transition-all h-20"
                      >
                        <div className={`p-1.5 rounded-md bg-white/5 text-o-zinc-400 group-hover:text-white group-hover:${theme.accent} transition-colors mb-2`}>
                          {getLinkIcon(link.title)}
                        </div>
                        <span className="text-[10px] font-mono font-bold uppercase text-o-zinc-500 group-hover:text-white transition-colors text-center w-full truncate px-1">
                          {link.title}
                        </span>
                      </a>
                    ))}
                  </div>
                </section>

                {/* SKILLS */}
                <section className="p-4 bg-black rounded-lg border border-white/10 font-mono text-xs">
                  <div className="text-white/40 mb-2 border-b border-white/10 pb-1 flex justify-between">
                    <span>$ ls ./skills</span>
                    <span className="text-[10px] opacity-50">read-only</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {profile.skills.map((skill, i) => (
                      <span key={`skill-${i}`} className={`${theme.accent} hover:underline cursor-default`}>
                        {skill}
                      </span>
                    ))}
                    <span className="animate-pulse w-2 h-4 bg-white/50 block ml-1" aria-hidden="true" />
                  </div>
                </section>

                {/* DYNAMIC WIDGETS */}
                {profile.parsedWidgetSettings && (
                  <section className="mt-2 flex flex-col">
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-white/30 mb-4 px-1 shrink-0">
                      <Activity className="w-3.5 h-3.5" aria-hidden="true" /> Widget_Cluster
                    </div>
                    <div className="w-full dark pb-10 text-o-zinc-300">
                      <WidgetRenderer
                        settings={profile.parsedWidgetSettings}
                        products={profile.products || []}
                        username={profile.username}
                        spacing="sm"
                        themeName="blockpixel"
                      />
                    </div>
                  </section>
                )}

              </div>
            </div>

            {/* Sticky Action Bar */}
            <div className="p-4 border-t border-white/5 bg-[#0a0a0a] shrink-0 z-20">
              <Button
                className={`w-full bg-[#111] text-white border border-white/10 hover:border-white/30 hover:bg-[#1a1a1a] rounded-md h-12 text-xs font-bold font-mono uppercase tracking-widest transition-all ${theme.glow}`}
                onClick={handleBookingOpen}
              >
                <Sparkles className="w-4 h-4 mr-2" aria-hidden="true" />
                Initialize_Sequence
              </Button>
            </div>
          </aside>

          {/* RIGHT MAIN: IDE CHAT */}
          {/* min-h-0 eklendi: Chat'in boyutu bu bölümü taşırıp uzatmasın */}
          <section className="lg:col-span-8 h-full bg-[#0a0a0a] flex flex-col relative overflow-hidden min-h-0">

            {/* IDE Tabs */}
            <div className="h-10 bg-[#0a0a0a] border-b border-white/5 flex items-center px-0 shrink-0">
              <div className="h-full px-4 bg-[#050505] border-r border-white/5 flex items-center gap-2 text-xs font-mono text-white/90 border-t-2 border-t-blue-500">
                <FileCode className={`w-3.5 h-3.5 ${theme.accent}`} aria-hidden="true" />
                <span>assistant.tsx</span>
              </div>
              <div
                className="px-4 h-full flex items-center gap-2 text-xs font-mono text-white/40 hover:text-white/80 hover:bg-[#111] cursor-pointer border-r border-white/5 bg-[#080808] transition-colors"
                role="button"
                tabIndex={0}
                aria-label="Open config.json"
                onClick={handleConfigClick}
                onKeyDown={handleConfigClick}
              >
                <span className="text-yellow-500">{"{}"}</span> config.json
              </div>
            </div>

            {/* IDE Breadcrumbs */}
            <div className="h-8 bg-[#050505] border-b border-white/5 flex items-center px-5 text-[10px] font-mono text-white/40 gap-2 shrink-0">
              <Folder className="w-3 h-3" aria-hidden="true" />
              <span>src</span>
              <span>/</span>
              <span>modules</span>
              <span>/</span>
              <span className="text-white/70">Ai_Concierge</span>
            </div>

            {/* Chat Area */}
            {/* min-h-0 ve flex-col eklendi: İçerik büyüdükçe dışa taşmak yerine içerde kalsın */}
            <div className="flex-1 relative bg-[#050505] overflow-hidden min-h-0 flex flex-col">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:20px_20px]" />
              <div className="relative z-10 min-h-0 flex flex-col flex-1">
                <WidgetThemeProvider themeName="blockpixel">
                  <ChatInterface
                    username={profile.username}
                    userName={profile.name}
                    avatarUrl={profile.avatarUrl || undefined}
                    onBookingIntent={handleBookingOpen}
                    transparent={true}
                  />
                </WidgetThemeProvider>
              </div>
            </div>

            {/* IDE Status Bar */}
            <IdeStatusBar />

          </section>
        </main>

        <BookingModal
          isOpen={isBookingOpen}
          onClose={handleBookingClose}
          hostUsername={profile.username}
          hostName={profile.name}
        />

        {/* Integrated Branding */}
        <Branding left className="bottom-12" />
      </div>
    </SessionProvider>
  );
};
