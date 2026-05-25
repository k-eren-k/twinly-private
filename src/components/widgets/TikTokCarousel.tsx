"use client";

import { motion } from "framer-motion";
import { ExternalLink, Play, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface TikTokCarouselProps {
  username: string;
  videos?: string[];
  className?: string;
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
    </svg>
  );
}

export function TikTokCarousel({ username, videos = [], className }: TikTokCarouselProps) {
  const theme = useWidgetTheme();

  if (!username) return null;
  const profileUrl = `https://tiktok.com/@${username}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("relative overflow-hidden p-6", className)}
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
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-2">
        <div className="flex items-center gap-3">
          <div className="relative group">
            <div
              className="absolute -inset-1 blur opacity-20 group-hover:opacity-40 transition duration-500"
              style={{
                background: theme.header.iconBackground,
                borderRadius: theme.button.primary.borderRadius,
              }}
            />
            <div
              className="relative p-2.5"
              style={{
                background: theme.header.iconBackground,
                color: theme.header.iconColor,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              <TikTokIcon className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3
              className="text-sm font-bold tracking-tight leading-none"
              style={{
                color: theme.header.titleColor,
                fontFamily: theme.text.fontFamily,
              }}
            >
              TikTok
            </h3>
            <span
              className="text-[10px] font-medium uppercase tracking-[0.1em]"
              style={{ color: theme.header.subtitleColor }}
            >
              Latest Content
            </span>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-1.5 px-3 py-1.5 transition-all duration-300"
          style={{
            background: theme.input.background,
            borderRadius: theme.badge.borderRadius,
            color: theme.text.primary,
          }}
        >
          <span className="text-[11px] font-bold">@{username}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Video Carousel / Empty State */}
      {videos.length > 0 ? (
        <div className="relative">
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide snap-x">
            {videos.map((url, index) => (
              <motion.a
                key={index}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -5 }}
                className="flex-shrink-0 relative aspect-[9/16] w-36 overflow-hidden group snap-start shadow-md"
                style={{
                  borderRadius: theme.card.borderRadius,
                  background: theme.card.background,
                  borderWidth: theme.container.borderWidth,
                  borderStyle: "solid",
                  borderColor: theme.card.borderColor,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-zinc-400/20 to-zinc-900/80 group-hover:scale-110 transition-transform duration-700" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                    style={{
                      background: `${theme.text.primary}30`,
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <Play className="w-4 h-4 fill-white" style={{ color: theme.text.primary }} />
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <div
                    className="h-1 w-8 rounded-full mb-1.5"
                    style={{ background: `${theme.text.primary}40` }}
                  />
                  <p
                    className="text-[10px] font-bold uppercase tracking-tighter"
                    style={{ color: `${theme.text.primary}90` }}
                  >
                    Watch Now
                  </p>
                </div>
              </motion.a>
            ))}

            {/* View All Card */}
            <a
              href={profileUrl}
              className="flex-shrink-0 flex flex-col items-center justify-center aspect-[9/16] w-36 border-2 border-dashed transition-colors group"
              style={{
                borderRadius: theme.card.borderRadius,
                borderColor: theme.card.borderColor,
                background: theme.card.background,
                borderWidth: theme.container.borderWidth,
                borderStyle: "dashed",
              }}
            >
              <ArrowRight className="w-6 h-6 mb-2 transition-colors" style={{ color: theme.text.secondary }} />
              <span
                className="text-[10px] font-bold uppercase"
                style={{ color: theme.text.secondary }}
              >
                View All
              </span>
            </a>
          </div>
        </div>
      ) : (
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex flex-col items-center justify-center p-10 group overflow-hidden shadow-inner"
          style={{
            background: theme.card.background,
            borderRadius: theme.card.borderRadius,
            borderWidth: theme.container.borderWidth,
            borderStyle: "solid",
            borderColor: theme.card.borderColor,
          }}
        >
          <div
            className="absolute -top-10 -right-10 w-32 h-32 blur-3xl rounded-full"
            style={{ background: `${theme.text.accent}10` }}
          />

          <TikTokIcon
            className="w-12 h-12 mb-4 group-hover:scale-110 transition-transform duration-500 text-zinc-400 dark:text-zinc-500"
          />
          <p
            className="text-sm font-bold transition-colors"
            style={{ color: theme.text.secondary }}
          >
            Visit TikTok Profile
          </p>
        </a>
      )}

      {/* Background Glow */}
      <div
        className="absolute -bottom-24 -left-24 w-48 h-48 blur-[80px] rounded-full pointer-events-none"
        style={{ background: `${theme.text.accent}08` }}
      />
    </motion.div>
  );
}
