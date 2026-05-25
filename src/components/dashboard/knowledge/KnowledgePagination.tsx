"use client";

import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    ChevronLeft, 
    ChevronRight, 
    ChevronsLeft, 
    ChevronsRight,
    MoreHorizontal 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface KnowledgePaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    className?: string;
}

export function KnowledgePagination({ 
    currentPage, 
    totalPages, 
    onPageChange,
    className 
}: KnowledgePaginationProps) {
    const { t } = useLanguage();

    // Sayfa değiştiğinde en tepeye scroll et (Opsiyonel, UX için iyi)
    useEffect(() => {
        // window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentPage]);

    // Sayfalama algoritması (1, 2, ..., 5, 6, 7, ..., 10 gibi)
    const paginationRange = useMemo(() => {
        const delta = 1; // Aktif sayfanın sağında solunda kaç sayı görünsün
        const range = [];
        const rangeWithDots: (number | string)[] = [];
        let l: number | undefined;

        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
                range.push(i);
            }
        }

        range.forEach((i) => {
            if (l) {
                if (i - l === 2) {
                    rangeWithDots.push(l + 1);
                } else if (i - l !== 1) {
                    rangeWithDots.push('...');
                }
            }
            rangeWithDots.push(i);
            l = i;
        });

        return rangeWithDots;
    }, [currentPage, totalPages]);

    if (totalPages <= 1) return null;

    return (
        <nav 
            className={cn("flex flex-col items-center justify-center gap-4 py-6", className)}
            aria-label="Pagination"
        >
            <div className="flex items-center p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-lg shadow-zinc-200/20 dark:shadow-black/40">
                
                {/* First Page (Desktop only) */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="hidden sm:flex w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30"
                    onClick={() => onPageChange(1)}
                    disabled={currentPage === 1}
                >
                    <ChevronsLeft className="w-4 h-4" />
                </Button>

                {/* Previous */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 mr-1"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="w-4 h-4" />
                </Button>

                {/* Page Numbers (Desktop) */}
                <div className="hidden sm:flex items-center gap-1 mx-1">
                    {paginationRange.map((page, index) => {
                        if (page === '...') {
                            return (
                                <span key={`dots-${index}`} className="w-8 flex justify-center text-zinc-400">
                                    <MoreHorizontal className="w-4 h-4" />
                                </span>
                            );
                        }

                        const isCurrent = page === currentPage;
                        return (
                            <button
                                key={page}
                                onClick={() => onPageChange(page as number)}
                                className={cn(
                                    "relative w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium transition-colors z-10",
                                    isCurrent 
                                        ? "text-white dark:text-black font-bold" 
                                        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                )}
                            >
                                {isCurrent && (
                                    <motion.div
                                        layoutId="activePageIndicator"
                                        className="absolute inset-0 bg-zinc-900 dark:bg-white rounded-full -z-10 shadow-md"
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                                {page}
                            </button>
                        );
                    })}
                </div>

                {/* Mobile Page Indicator (Text) */}
                <span className="sm:hidden px-4 text-sm font-medium text-zinc-600 dark:text-zinc-300 min-w-[80px] text-center">
                    {currentPage} / {totalPages}
                </span>

                {/* Next */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 ml-1"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                >
                    <ChevronRight className="w-4 h-4" />
                </Button>

                {/* Last Page (Desktop only) */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="hidden sm:flex w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30"
                    onClick={() => onPageChange(totalPages)}
                    disabled={currentPage === totalPages}
                >
                    <ChevronsRight className="w-4 h-4" />
                </Button>
            </div>
            
            {/* Optional: Summary Text */}
            <p className="text-xs text-zinc-400 dark:text-zinc-500 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {t("public.common.pagination.showing") || "Showing page"} <span className="font-medium text-zinc-900 dark:text-zinc-200">{currentPage}</span> {t("public.common.pagination.of") || "of"} <span className="font-medium text-zinc-900 dark:text-zinc-200">{totalPages}</span>
            </p>
        </nav>
    );
}
