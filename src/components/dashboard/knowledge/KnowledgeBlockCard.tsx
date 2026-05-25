"use client";

import { motion } from "framer-motion";
import { 
    Trash2, 
    Edit2, 
    Calendar, 
    Signal, 
    MoreHorizontal,
    Zap,
    Archive
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";

interface KnowledgeBlock {
    id: string;
    title: string;
    content: string;
    category: string | null;
    priority: number;
    isActive: boolean;
    blockType: string;
    metadata: string | null;
    createdAt: Date;
}

interface KnowledgeBlockCardProps {
    block: KnowledgeBlock;
    index: number;
    onEdit: (block: KnowledgeBlock) => void;
    onDelete: (id: string) => void;
}

export function KnowledgeBlockCard({ block, index, onEdit, onDelete }: KnowledgeBlockCardProps) {
    const { t, language } = useLanguage();

    // Öncelik rengini belirleyen helper
    const getPriorityStyle = (p: number) => {
        if (p >= 80) return { 
            bar: "bg-rose-500", 
            badge: "text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-900/20 dark:border-rose-900/30 dark:text-rose-400",
            icon: "text-rose-500"
        };
        if (p >= 50) return { 
            bar: "bg-amber-500", 
            badge: "text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-400",
            icon: "text-amber-500"
        };
        return { 
            bar: "bg-blue-500", 
            badge: "text-blue-600 bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-900/30 dark:text-blue-400",
            icon: "text-blue-500"
        };
    };

    const style = getPriorityStyle(block.priority);

    // Tarih formatlayıcı
    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", {
            day: "numeric",
            month: "short",
        });
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            onClick={() => onEdit(block)}
            className={cn(
                "group relative flex flex-col p-6 rounded-[1.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 cursor-pointer transition-all duration-300",
                "hover:shadow-xl hover:shadow-zinc-200/50 dark:hover:shadow-black/50 hover:-translate-y-1",
                !block.isActive && "opacity-60 grayscale-[0.5] hover:opacity-100 hover:grayscale-0"
            )}
        >
            {/* Priority Side Bar Indicator */}
            <div className={cn(
                "absolute left-0 top-6 bottom-6 w-1 rounded-r-full transition-all duration-300 opacity-60 group-hover:opacity-100",
                style.bar
            )} />

            {/* Header: Badges & Priority */}
            <div className="flex justify-between items-start mb-4 pl-3">
                <div className="flex flex-wrap gap-2">
                    {/* Category Badge */}
                    <Badge
                        variant="outline"
                        className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 font-medium px-2.5 py-1 text-xs border-zinc-200 dark:border-zinc-700"
                    >
                        {block.category || t("knowledge.general")}
                    </Badge>
                    
                    {/* Priority Badge */}
                    <Badge
                        variant="outline"
                        className={cn("rounded-lg px-2 py-1 text-[10px] font-bold border", style.badge)}
                    >
                        <Signal className="w-3 h-3 mr-1" />
                        {block.priority}
                    </Badge>
                </div>

                {/* Edit Button (Visible on Hover - Desktop) */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 hidden md:block">
                     <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 mb-5 pl-3 relative">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {block.title}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {block.content}
                </p>
                {/* Subtle fade for text overflow */}
                <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-white dark:from-zinc-900 to-transparent pointer-events-none" />
            </div>

            {/* Footer: Meta Info & Mobile Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800/50 mt-auto pl-3">
                <div className="flex items-center gap-4 text-xs font-medium text-zinc-400">
                    {/* Status */}
                    <div className="flex items-center gap-1.5" title={block.isActive ? "Active" : "Inactive"}>
                        <div className="relative flex h-2 w-2">
                          {block.isActive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                          <span className={cn("relative inline-flex rounded-full h-2 w-2", block.isActive ? "bg-emerald-500" : "bg-zinc-300")}></span>
                        </div>
                        <span className={cn(block.isActive ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400")}>
                            {block.isActive ? t("knowledge.activeNode") : t("knowledge.dormant")}
                        </span>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(block.createdAt)}
                    </div>
                </div>

                {/* Actions (Always visible on mobile, slide in on desktop) */}
                <div className="flex items-center gap-1 md:translate-x-4 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 transition-all duration-300">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(block.id);
                        }}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                    <div className="md:hidden"> {/* Only show Edit on mobile here as desktop has top right */}
                         <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-400">
                             <Edit2 className="w-4 h-4" />
                         </Button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
