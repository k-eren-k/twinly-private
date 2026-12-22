"use client";

import React, { useState, useMemo } from "react";
import { SessionProvider } from "next-auth/react";
import {
  MessageSquare,
  X,
  ExternalLink,
  Activity,
  Zap,
  Globe,
} from "lucide-react";
import { clsx } from "clsx"; // Opsiyonel: Class birleştirme için önerilir

// UI Components
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Custom Components
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";

// Types
import type { ProfileData } from "../PublicProfile";

// --- SUB-COMPONENTS (Dosya içinde modülerlik için) ---

const BackgroundEffects = React.memo(() => (
  <div className="fixed inset-0 z-0 pointer-events-none select-none">
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-o-purple-900/10 rounded-full blur-[100px] opacity-30" />
    <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03]" />
  </div>
));

BackgroundEffects.displayName = "BackgroundEffects";

interface HeaderProps {
  profile: ProfileData;
  onBookClick: () => void;
  onChatClick: () => void;
}

const ProfileHeader: React.FC<HeaderProps> = ({ profile, onBookClick, onChatClick }) => {
  return (
    <div className="relative mb-8 overflow-hidden transition-all duration-1000 border group rounded-3xl p-8 md:p-12 bg-white/[0.03] backdrop-blur-md border-white/5">
      {/* Header Decorations */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-o-purple-500 to-blue-500 opacity-50" />
      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-o-purple-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-1000" />

      <div className="relative flex flex-col items-center gap-8 md:flex-row md:items-start">
        <div className="relative shrink-0">
          <div className="absolute -inset-0.5 bg-gradient-to-br from-blue-500 to-o-purple-500 rounded-full opacity-70 blur-sm" />
          <Avatar className="relative w-32 h-32 border-2 md:w-40 md:h-40 border-white/10">
            <AvatarImage
              src={profile.avatarUrl || ""}
              alt={profile.name}
              className="object-cover"
            />
            <AvatarFallback className="text-2xl font-bold bg-black">
              {profile.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="absolute bottom-1 right-1 bg-o-emerald-500 w-4 h-4 rounded-full border-2 border-black shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
        </div>

        <div className="flex-1 space-y-4 text-center md:text-left">
          <div>
            <h1 className="mb-2 text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/70 md:text-6xl">
              {profile.name}
            </h1>
            <p className="flex items-center justify-center gap-2 text-lg font-medium md:justify-start text-blue-200/80 md:text-xl">
              <Activity className="w-4 h-4 text-blue-400" />
              {profile.headline}
            </p>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-o-zinc-400 md:text-base">
            {profile.bio}
          </p>

          {profile.skills.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-2 md:justify-start">
              {profile.skills.map((skill, i) => (
                <Badge
                  key={`${skill}-${i}`}
                  variant="secondary"
                  className="border transition-all bg-white/5 hover:bg-white/10 text-blue-200/70 border-white/5"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-4 md:justify-start">
            <Button
              onClick={onBookClick}
              className="px-6 h-12 text-white bg-blue-600 border shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:bg-blue-500 rounded-xl border-blue-400/20"
            >
              <Zap className="w-4 h-4 mr-2" />
              Book Session
            </Button>
            <Button
              onClick={onChatClick}
              variant="outline"
              className="px-6 h-12 text-white border-white/10 bg-white/5 hover:bg-white/10 rounded-xl backdrop-blur-sm"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat AI
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChatWidgetProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  profile: ProfileData;
  onBookingIntent: () => void;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ isOpen, setIsOpen, profile, onBookingIntent }) => {
  return (
    <>
      <div className="fixed z-50 bottom-6 right-6">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close Chat" : "Open Chat"}
          className="flex items-center justify-center text-white transition-transform bg-blue-600 rounded-full w-14 h-14 hover:bg-blue-500 shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:scale-105"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-40 flex flex-col animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-white/5">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500 rounded-full blur-[2px] opacity-50 animate-pulse" />
              <div className="relative z-10 w-2 h-2 bg-green-500 rounded-full" />
            </div>
            <span className="text-sm font-medium text-white">AI Assistant</span>
          </div>

          <div className="relative flex-1 bg-black/50 flex flex-col overflow-hidden min-h-0">
            <WidgetThemeProvider themeName="dark">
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
      )}
    </>
  );
};

// --- MAIN COMPONENT ---

export function AeroVision({ profile }: { profile: ProfileData }) {
  const [showBooking, setShowBooking] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Widget settings memoization to prevent unnecessary re-parses
  const widgetSettings = useMemo(() => profile.parsedWidgetSettings, [profile.parsedWidgetSettings]);

  return (
    <SessionProvider>
      <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30 overflow-x-hidden font-sans">
        
        <BackgroundEffects />

        <div className="relative z-10 max-w-6xl px-4 py-8 mx-auto md:py-16">
          
          <ProfileHeader 
            profile={profile} 
            onBookClick={() => setShowBooking(true)}
            onChatClick={() => setIsChatOpen(true)}
          />

          {/* Links Grid */}
          <div className="grid grid-cols-1 gap-4 mb-16 sm:grid-cols-2 lg:grid-cols-3">
            {profile.links.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex items-center justify-between p-4 overflow-hidden transition-all duration-300 border group rounded-xl bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <div className="relative z-10 flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 transition-colors rounded-lg bg-black/40 text-blue-400 group-hover:text-white">
                    <Globe className="w-5 h-5" />
                  </div>
                  <span className="font-medium transition-colors text-o-zinc-200 group-hover:text-white">
                    {link.title}
                  </span>
                </div>
                <ExternalLink className="relative z-10 w-4 h-4 transition-colors text-o-zinc-600 group-hover:text-blue-400" />
              </a>
            ))}
          </div>

          {/* Dynamic Content Area */}
          <div className="min-h-[400px]">
            {widgetSettings && (
              <WidgetRenderer
                settings={widgetSettings}
                products={profile.products || []}
                username={profile.username}
                layout="grid"
                themeName="aerovision"
              />
            )}
          </div>

          <footer className="flex flex-col items-center gap-4 py-8 mt-24 text-center border-t border-white/5">
            <div className="text-sm font-medium text-o-zinc-500">
              © {new Date().getFullYear()} {profile.name}
            </div>
            <Branding />
          </footer>
        </div>

        <ChatWidget 
          isOpen={isChatOpen} 
          setIsOpen={setIsChatOpen} 
          profile={profile}
          onBookingIntent={() => setShowBooking(true)}
        />

        <BookingModal
          isOpen={showBooking}
          onClose={() => setShowBooking(false)}
          hostUsername={profile.username}
          hostName={profile.name}
        />
      </div>
    </SessionProvider>
  );
}
