"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLiveCount } from "@/hooks/use-live-count";
import { useWidgetTheme } from "./ThemeProvider";

export function LiveViewerCount({ username, className }: { username: string; className?: string }) {
  const { count, isLoading } = useLiveCount(username);
  const theme = useWidgetTheme();

  if (count === 0 && !isLoading) return null;

  return (
    <motion.div
      layout
      className={cn("group relative inline-flex items-center gap-1.5 p-1", className)}
      style={{
        background: theme.container.background,
        borderRadius: theme.badge.borderRadius,
        borderWidth: theme.container.borderWidth,
        borderStyle: "solid",
        borderColor: theme.container.borderColor,
        boxShadow: theme.container.boxShadow,
        backdropFilter: theme.container.backdropBlur,
      }}
    >
      {/* Live Badge */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 shadow-sm"
        style={{
          background: theme.button.secondary.background,
          borderRadius: theme.badge.borderRadius,
          borderWidth: theme.container.borderWidth,
          borderStyle: "solid",
          borderColor: theme.container.borderColor,
        }}
      >
        <div className="relative h-2 w-2">
          <span
            className="absolute inset-0 rounded-full animate-ping opacity-60"
            style={{ background: theme.text.accent }}
          />
          <span
            className="relative block h-2 w-2 rounded-full"
            style={{
              background: theme.text.accent,
              boxShadow: `0 0 8px ${theme.text.accent}80`,
            }}
          />
        </div>
        <span
          className="text-[10px] font-black uppercase tracking-[0.2em]"
          style={{ color: theme.text.primary }}
        >
          Live
        </span>
      </div>

      {/* Viewer Count */}
      <div className="flex items-center gap-2.5 px-3 pr-4">
        <div className="flex -space-x-2">
          <div
            className="p-1.5 rounded-full transition-colors duration-500"
            style={{
              background: count && count > 0 ? `${theme.text.accent}15` : "transparent",
              color: count && count > 0 ? theme.text.accent : theme.text.secondary,
            }}
          >
            <Users className="w-3.5 h-3.5 stroke-[2.5px]" />
          </div>
        </div>

        <div className="flex flex-col">
          <AnimatePresence mode="popLayout" initial={false}>
            {isLoading && count === null ? (
              <div
                className="h-4 w-10 animate-pulse rounded-full"
                style={{ background: theme.input.background }}
              />
            ) : (
              <motion.div
                key="viewer-content"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-baseline gap-1"
              >
                <div className="relative h-[1.2rem] overflow-hidden leading-none">
                  <AnimatePresence mode="popLayout">
                    <motion.span
                      key={count}
                      initial={{ y: 15, opacity: 0, rotateX: 45 }}
                      animate={{ y: 0, opacity: 1, rotateX: 0 }}
                      exit={{ y: -15, opacity: 0, rotateX: -45 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="block text-sm font-bold tracking-tight"
                      style={{
                        color: theme.text.primary,
                        fontFamily: theme.text.fontFamilyMono,
                      }}
                    >
                      {count}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span
                  className="text-[11px] font-medium lowercase"
                  style={{ color: theme.text.secondary }}
                >
                  viewers
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Hover Ring Effect */}
      <div
        className="absolute inset-0 border-2 transition-all duration-700 pointer-events-none"
        style={{
          borderRadius: theme.badge.borderRadius,
          borderColor: "transparent",
        }}
      />

      {/* Shimmer Overlay */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ borderRadius: theme.badge.borderRadius }}
      >
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear", repeatDelay: 5 }}
          className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
        />
      </div>
    </motion.div>
  );
}
