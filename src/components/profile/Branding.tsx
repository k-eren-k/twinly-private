"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandingProps {
    className?: string;
    left?: boolean;
    right?: boolean;
}

export const Branding = ({ className, left, right }: BrandingProps) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isAutoExpanded, setIsAutoExpanded] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            if (!isHovered) {
                setIsAutoExpanded(true);
                setTimeout(() => {
                    setIsAutoExpanded(false);
                }, 2500);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [isHovered]);

    const isActive = isHovered || isAutoExpanded;

    return (
        <div className={cn(
            "fixed bottom-8 z-[100] perspective-1000 group/dock",
            left ? "left-8" : right ? "right-8" : "left-1/2 -translate-x-1/2",
            className
        )}>
            {/* Ambient Glow */}
            <div className={cn(
                "absolute -inset-2 bg-gradient-to-r from-o-emerald-500/30 via-blue-500/30 to-o-purple-500/30 rounded-full blur-xl transition-opacity duration-700",
                isActive ? "opacity-100" : "opacity-20 group-hover/dock:opacity-60"
            )} />

            <a
                href="https://twinly.me"
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="relative flex items-center p-[1px] rounded-full overflow-hidden transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
                {/* Border Beam */}
                <div className="absolute inset-[-100%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2E8F0_0%,#505050_50%,#E2E8F0_100%)] dark:bg-[conic-gradient(from_90deg_at_50%_50%,#000000_0%,#FFFFFF_50%,#000000_100%)] opacity-100" />

                {/* Main Content Box */}
                <div className={cn(
                    "relative h-full w-full flex items-center bg-white/95 dark:bg-[#050505]/95 backdrop-blur-xl rounded-full transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    isActive ? "pl-1.5 pr-4 py-1.5" : "p-1.5"
                )}>
                    {/* Logo Box */}
                    <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-b from-o-zinc-100 to-o-zinc-200 dark:from-o-zinc-800 dark:to-o-zinc-950 border border-o-zinc-200 dark:border-o-zinc-800 text-o-zinc-800 dark:text-o-zinc-200 shrink-0 z-20 overflow-hidden shadow-sm">
                        <Fingerprint className="w-4 h-4 relative z-10" strokeWidth={2} />
                        <div className={cn("absolute inset-0 bg-o-emerald-500/20 blur-md transition-opacity duration-500", isActive ? "opacity-100" : "opacity-0")} />
                        <div className={cn("absolute top-0 w-full h-[1px] bg-o-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)] -translate-y-4 transition-opacity duration-300", isActive ? "opacity-100 animate-[scan_1.5s_ease-in-out_infinite]" : "opacity-0")} />
                    </div>

                    {/* Text Area */}
                    <div className={cn(
                        "overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        isActive ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"
                    )}>
                        <div className="h-5 flex items-center gap-2 select-none whitespace-nowrap">
                            <span className="font-bold text-[13px] text-o-zinc-800 dark:text-o-zinc-100 font-sans tracking-tight">
                                Twinly
                            </span>
                            <div className="relative overflow-hidden px-1.5 py-0.5 rounded bg-gradient-to-br from-o-emerald-500 to-green-600 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                                <div className="absolute inset-0 bg-white/20 -translate-x-full animate-[shimmer_2s_infinite]" />
                                <span className="relative z-10 flex items-center gap-0.5 text-[9px] font-black text-white uppercase tracking-wider">
                                    GT <Sparkles className="w-1.5 h-1.5 opacity-90" />
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        </div>
    );
};

