"use client";

import { motion } from "framer-motion";
import { Podcast, Headphones, ExternalLink, AudioLines, Music } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface PodcastPlayerProps {
  feedUrl: string;
  platform?: 'spotify' | 'apple' | 'rss';
  className?: string;
}

function extractSpotifyId(url: string): { type: 'show' | 'episode'; id: string } | null {
  const showMatch = url.match(/spotify\.com\/show\/([a-zA-Z0-9]+)/);
  if (showMatch) return { type: 'show', id: showMatch[1] };
  const episodeMatch = url.match(/spotify\.com\/episode\/([a-zA-Z0-9]+)/);
  if (episodeMatch) return { type: 'episode', id: episodeMatch[1] };
  return null;
}

function extractAppleId(url: string): string | null {
  const match = url.match(/podcasts\.apple\.com\/.*\/id(\d+)/);
  return match ? match[1] : null;
}

export function PodcastPlayer({ feedUrl, platform = 'spotify', className = "" }: PodcastPlayerProps) {
  const theme = useWidgetTheme();

  if (!feedUrl) return null;

  const spotifyData = extractSpotifyId(feedUrl);
  const appleId = extractAppleId(feedUrl);

  const Header = ({ icon: Icon, title, subtitle }: any) => (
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
            className="relative p-2.5 shadow-lg"
            style={{
              background: theme.header.iconBackground,
              color: theme.header.iconColor,
              borderRadius: theme.button.primary.borderRadius,
            }}
          >
            <Icon className="w-5 h-5" />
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
            {title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            <AudioLines className="w-3 h-3 animate-pulse" style={{ color: theme.text.secondary }} />
            <span
              className="text-[10px] font-medium uppercase tracking-[0.1em]"
              style={{ color: theme.header.subtitleColor }}
            >
              {subtitle}
            </span>
          </div>
        </div>
      </div>
      <a
        href={feedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 transition-all"
        style={{
          background: theme.input.background,
          borderRadius: theme.badge.borderRadius,
          color: theme.text.secondary,
        }}
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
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
      {/* Spotify */}
      {spotifyData && (
        <>
          <Header icon={Podcast} title="Spotify" subtitle="Listen Now" />
          <div
            className="overflow-hidden"
            style={{
              borderRadius: theme.card.borderRadius,
              background: theme.card.background,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.card.borderColor,
            }}
          >
            <iframe
              src={`https://open.spotify.com/embed/${spotifyData.type}/${spotifyData.id}?utm_source=generator&theme=0`}
              width="100%"
              height={spotifyData.type === 'show' ? "352" : "152"}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="border-0"
            />
          </div>
        </>
      )}

      {/* Apple Podcasts */}
      {!spotifyData && appleId && (
        <>
          <Header icon={Music} title="Apple Podcasts" subtitle="Listen on Apple" />
          <motion.a
            href={feedUrl}
            whileHover={{ y: -5 }}
            className="flex items-center gap-5 p-6"
            style={{
              background: theme.card.background,
              borderRadius: theme.card.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.card.borderColor,
            }}
          >
            <div
              className="relative w-16 h-16 flex items-center justify-center shadow-lg"
              style={{
                background: theme.header.iconBackground,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              <Headphones className="w-8 h-8" style={{ color: theme.header.iconColor }} />
            </div>
            <div className="flex-1">
              <p
                className="text-sm font-bold"
                style={{ color: theme.text.primary }}
              >
                Open in Podcasts
              </p>
              <p
                className="text-[11px] font-medium uppercase tracking-widest mt-1"
                style={{ color: theme.text.secondary }}
              >
                Tap to Play
              </p>
            </div>
          </motion.a>
        </>
      )}

      {/* Generic RSS */}
      {!spotifyData && !appleId && (
        <>
          <Header icon={Podcast} title="Podcast Feed" subtitle="Press to Listen" />
          <a
            href={feedUrl}
            className="flex items-center gap-4 p-5"
            style={{
              background: theme.card.background,
              borderRadius: theme.card.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.card.borderColor,
            }}
          >
            <div
              className="p-4"
              style={{
                background: theme.header.iconBackground,
                color: theme.header.iconColor,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              <Headphones />
            </div>
            <span
              className="font-bold text-sm"
              style={{ color: theme.text.primary }}
            >
              Listen to Episode
            </span>
          </a>
        </>
      )}
    </motion.div>
  );
}
