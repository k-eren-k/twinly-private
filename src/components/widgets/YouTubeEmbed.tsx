"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Youtube, Play, ArrowUpRight, MonitorPlay } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface YouTubeEmbedProps {
  videoId: string;
  className?: string;
}

export function YouTubeEmbed({ videoId, className = "" }: YouTubeEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const theme = useWidgetTheme();

  if (!videoId) return null;

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("relative overflow-hidden p-4", className)}
      style={{
        background: theme.container.background,
        borderRadius: theme.container.borderRadius,
        borderWidth: theme.container.borderWidth,
        borderStyle: "solid",
        borderColor: theme.container.borderColor,
        boxShadow: theme.container.boxShadow,
        backdropFilter: theme.container.backdropBlur,
      }}
    >
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3">
          <div className="relative p-2.5" style={{ background: theme.header.iconBackground, borderRadius: theme.button.primary.borderRadius }}>
            <Youtube className="w-5 h-5" style={{ color: theme.header.iconColor }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight leading-none" style={{ color: theme.header.titleColor }}>Featured Video</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <MonitorPlay className="w-3 h-3" style={{ color: theme.text.accent }} />
              <span className="text-[10px] font-medium uppercase tracking-[0.1em]" style={{ color: theme.header.subtitleColor }}>Click to play</span>
            </div>
          </div>
        </div>

        <a
          href={`https://youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 transition-all duration-300"
          style={{ background: theme.input.background, borderRadius: theme.badge.borderRadius, color: theme.text.secondary }}
          aria-label="Open video in YouTube"
        >
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-md" style={{ borderRadius: theme.card.borderRadius }}>
        {!isPlaying ? (
          <button
            onClick={() => setIsPlaying(true)}
            className="absolute inset-0 w-full h-full flex items-center justify-center focus:outline-none"
            aria-label="Play featured video"
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsPlaying(true); } }}
          >
            <img
              src={thumbnailUrl}
              alt="Video thumbnail"
              className="w-full h-full object-cover transition-transform duration-500"
              onLoad={() => setThumbLoaded(true)}
              onError={(e) => { (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`; }}
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

            <div className="relative z-10">
              <div className="flex items-center justify-center w-14 h-14 rounded-full" style={{ background: theme.text.accent }}>
                <Play className="w-6 h-6" style={{ color: theme.header.iconColor }} />
              </div>
            </div>
          </button>
        ) : (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0`}
            title="YouTube video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
            loading="lazy"
          />
        )}
      </div>

      <div className="mt-3 text-[11px] font-medium" style={{ color: theme.text.secondary }}>
        <span style={{ color: theme.text.accent }} className="font-bold">Premium Quality</span>
      </div>
    </motion.div>
  );
}
