"use client";

import { useState } from "react";
import { Image as ImageIcon, ZoomIn, ExternalLink, Download } from "lucide-react";

interface ImageBlockProps {
    imageUrl: string;
    title?: string;
    caption?: string;
}

export function ImageBlock({ imageUrl, title, caption }: ImageBlockProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [isZoomed, setIsZoomed] = useState(false);

    return (
        <>
            <div className="rounded-2xl bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 overflow-hidden group">
                {/* Image Container */}
                <div className="relative aspect-video bg-zinc-100 dark:bg-zinc-900">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
                        </div>
                    )}

                    {hasError ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400">
                            <ImageIcon className="w-12 h-12 opacity-50" />
                            <p className="text-sm mt-2">Failed to load image</p>
                        </div>
                    ) : (
                        <img
                            src={imageUrl}
                            alt={title || "Image"}
                            className={`w-full h-full object-cover transition-all ${isLoading ? "opacity-0" : "opacity-100"}`}
                            onLoad={() => setIsLoading(false)}
                            onError={() => {
                                setIsLoading(false);
                                setHasError(true);
                            }}
                        />
                    )}

                    {/* Overlay Actions */}
                    {!hasError && !isLoading && (
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                            <button
                                onClick={() => setIsZoomed(true)}
                                className="p-3 rounded-xl bg-white/90 hover:bg-white text-zinc-900 transition-colors"
                                title="Zoom"
                            >
                                <ZoomIn className="w-5 h-5" />
                            </button>
                            <a
                                href={imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-3 rounded-xl bg-white/90 hover:bg-white text-zinc-900 transition-colors"
                                title="Open in new tab"
                            >
                                <ExternalLink className="w-5 h-5" />
                            </a>
                        </div>
                    )}
                </div>

                {/* Caption */}
                {(title || caption) && (
                    <div className="p-4">
                        {title && <h4 className="font-semibold text-zinc-900 dark:text-white">{title}</h4>}
                        {caption && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{caption}</p>}
                    </div>
                )}
            </div>

            {/* Zoom Modal */}
            {isZoomed && (
                <div
                    className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-zoom-out"
                    onClick={() => setIsZoomed(false)}
                >
                    <img
                        src={imageUrl}
                        alt={title || "Image"}
                        className="max-w-full max-h-full object-contain rounded-lg"
                    />
                </div>
            )}
        </>
    );
}

