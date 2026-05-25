"use client";

import { useState, useEffect } from "react";
import { ExternalLink, Globe, RefreshCw } from "lucide-react";

interface BookmarkBlockProps {
    url: string;
    title?: string;
    description?: string;
    favicon?: string;
}

export function BookmarkBlock({ url, title, description, favicon }: BookmarkBlockProps) {
    const [isLoading, setIsLoading] = useState(false);

    // Extract domain for display
    const getDomain = (url: string) => {
        try {
            return new URL(url).hostname.replace("www.", "");
        } catch {
            return url;
        }
    };

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-lg transition-all"
        >
            <div className="p-4 flex items-start gap-4">
                {/* Favicon */}
                <div className="flex-shrink-0">
                    {favicon ? (
                        <img
                            src={favicon}
                            alt=""
                            className="w-12 h-12 rounded-xl object-contain bg-zinc-100 dark:bg-zinc-800 p-2"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                            }}
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                            <Globe className="w-6 h-6 text-white" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-zinc-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {title || getDomain(url)}
                    </h4>
                    {description && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                            {description}
                        </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-xs text-zinc-400">
                        <Globe className="w-3 h-3" />
                        <span className="truncate">{getDomain(url)}</span>
                    </div>
                </div>

                {/* External Link Icon */}
                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ExternalLink className="w-5 h-5 text-zinc-400" />
                </div>
            </div>
        </a>
    );
}

// Utility function to fetch URL metadata (to be used server-side)
export async function fetchUrlMetadata(url: string): Promise<{
    title?: string;
    description?: string;
    favicon?: string;
}> {
    try {
        const domain = new URL(url).origin;
        return {
            title: undefined,
            description: undefined,
            favicon: `${domain}/favicon.ico`
        };
    } catch {
        return {};
    }
}

