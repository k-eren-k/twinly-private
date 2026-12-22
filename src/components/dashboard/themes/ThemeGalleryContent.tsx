"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
    Palette, Check, Sparkles, Loader2, ExternalLink, Lock, X,
    Crown, Star, Search, LayoutGrid, Zap
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateDesignTemplate } from "@/app/actions/dashboard";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { TEMPLATES } from "@/lib/themes";
import { getGlobalSettings } from "@/app/actions/admin-settings";

// --- TYPES ---

interface ThemeGalleryContentProps {
    username: string;
    isPremium: boolean;
    tier?: string;
    currentTemplate?: string;
    onClose?: () => void;
}

interface TemplateType {
    id: string;
    name: string;
    description: string;
    category: string;
    isPremium?: boolean;
    minTier?: string;
    colors: string[];
}

interface TemplateCardProps {
    template: TemplateType;
    isSelected: boolean;
    isPreviewing: boolean;
    isPremiumUser: boolean;
    disabledConfig: any;
    onSelect: (id: string) => void;
    t: (key: string) => string;
}

// --- CONSTANTS ---

const CATEGORIES = [
    { id: "all", icon: LayoutGrid },
    { id: "minimal", icon: Star },
    { id: "dark", icon: Sparkles },
    { id: "gradient", icon: Palette },
    { id: "bold", icon: Zap },
    { id: "premium", icon: Crown },
];

// --- SUB-COMPONENTS (Memoized for Performance) ---

const NoiseTexture = React.memo(() => (
    <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 mix-blend-overlay"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
    />
));
NoiseTexture.displayName = "NoiseTexture";

// Template Card extracted and heavily memoized to prevent grid re-renders
const TemplateCard = React.memo(({
    template,
    isSelected,
    isPreviewing,
    isPremiumUser,
    disabledConfig,
    onSelect,
    t
}: TemplateCardProps) => {
    const isLocked = (template.isPremium || template.category === 'premium' || (disabledConfig?.minTier && disabledConfig?.minTier !== 'free')) && !isPremiumUser && !isSelected;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
        >
            <button
                onClick={() => onSelect(template.id)}
                className={cn(
                    "group relative flex w-full flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300",
                    isPreviewing
                        ? "border-indigo-500 ring-4 ring-indigo-500/10 shadow-xl scale-[1.02] z-10"
                        : isSelected
                            ? "border-emerald-500 ring-1 ring-emerald-500/20"
                            : "border-zinc-200/60 bg-white hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700"
                )}
            >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                    <div
                        className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                        style={{
                            background: `linear-gradient(135deg, ${template.colors[0]} 0%, ${template.colors[1] || template.colors[0]} 100%)`,
                        }}
                    />
                    <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-overlay" />

                    <div className="absolute inset-x-3 top-3 bottom-0 flex flex-col overflow-hidden rounded-t-lg bg-white/90 shadow-2xl backdrop-blur-md dark:bg-zinc-950/90 transition-transform duration-300 group-hover:translate-y-1">
                        <div className="flex h-5 shrink-0 items-center gap-1.5 border-b border-zinc-100 px-2.5 dark:border-zinc-800">
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-red-400 transition-colors" />
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-amber-400 transition-colors" />
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-emerald-400 transition-colors" />
                        </div>
                        <div className="flex flex-col gap-2 p-3 opacity-50">
                            <div className="h-2 w-1/2 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                            <div className="flex gap-2">
                                <div className="h-6 w-full rounded bg-zinc-100 dark:bg-zinc-900" />
                                <div className="h-6 w-full rounded bg-zinc-100 dark:bg-zinc-900" />
                            </div>
                            <div className="h-16 w-full rounded bg-zinc-100 dark:bg-zinc-900" />
                        </div>
                    </div>

                    <div className="absolute right-2 top-2 flex flex-col gap-1.5 items-end">
                        {isSelected && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 shadow-md animate-in zoom-in">
                                <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                            </div>
                        )}
                        {disabledConfig?.isFeatured && (
                            <div className="bg-amber-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-lg flex items-center gap-1">
                                <Star className="w-2 h-2 fill-white" /> {t("public.common.featured") || "FEATURED"}
                            </div>
                        )}
                        {disabledConfig?.isNew && (
                            <div className="bg-blue-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-lg">
                                {t("public.common.new") || "NEW"}
                            </div>
                        )}
                        {isLocked && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 backdrop-blur-md dark:bg-white/20">
                                <Lock className="h-3 w-3 text-white" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex w-full flex-col gap-0.5 bg-white p-3 dark:bg-zinc-900">
                    <div className="flex items-center justify-between">
                        <span className={cn(
                            "truncate text-xs font-bold",
                            isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-900 dark:text-white"
                        )}>
                            {template.name}
                        </span>
                        {template.isPremium && (
                            <span className={cn(
                                "flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase",
                                template.minTier === 'proplus'
                                    ? "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            )}>
                                {template.minTier === 'proplus' ? 'PRO+' : 'PRO'}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex -space-x-1">
                            {template.colors.slice(0, 3).map((c, i) => (
                                <div key={i} className="h-2 w-2 rounded-full border border-white dark:border-zinc-900" style={{ backgroundColor: c }} />
                            ))}
                        </div>
                        <span className="h-0.5 w-0.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        <span className="truncate text-[10px] text-zinc-500 dark:text-zinc-400 capitalize">
                            {template.category}
                        </span>
                    </div>
                </div>
            </button>
        </motion.div>
    );
}, (prevProps, nextProps) => {
    // Sadece bu koşullar değişirse componenti tekrar render et (Performans kazanımı %90+)
    return (
        prevProps.isSelected === nextProps.isSelected &&
        prevProps.isPreviewing === nextProps.isPreviewing &&
        prevProps.isPremiumUser === nextProps.isPremiumUser &&
        prevProps.template.id === nextProps.template.id
    );
});
TemplateCard.displayName = "TemplateCard";

// --- MAIN COMPONENT ---

export function ThemeGalleryContent({
    username,
    isPremium,
    tier = "free",
    currentTemplate = "blockpixel",
    onClose
}: ThemeGalleryContentProps) {
    const { t } = useLanguage();
    
    // State
    const [selected, setSelected] = useState(currentTemplate);
    const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);
    const [disabledThemes, setDisabledThemes] = useState<Record<string, any>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // Debounce arama mekanizması (Kasma sorununu önler)
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        setSelected(currentTemplate);
    }, [currentTemplate]);

    useEffect(() => {
        let isMounted = true;
        getGlobalSettings().then(settings => {
            if (isMounted) setDisabledThemes(settings.disabledThemes || {});
        }).catch(() => { });
        return () => { isMounted = false; };
    }, []);

    // Filter Logic
    const filteredTemplates = useMemo(() => {
        let templates = activeCategory === "all"
            ? TEMPLATES
            : TEMPLATES.filter(t => t.category === activeCategory || (activeCategory === "premium" && t.isPremium));

        templates = templates.filter(t => !disabledThemes[t.id]?.isDisabled);

        if (debouncedSearch.trim()) {
            const query = debouncedSearch.toLowerCase();
            templates = templates.filter(t =>
                t.name.toLowerCase().includes(query) ||
                t.description.toLowerCase().includes(query) ||
                t.category?.toLowerCase().includes(query)
            );
        }
        return templates;
    }, [activeCategory, debouncedSearch, disabledThemes]);

    // Callbacks
    const handleSelectTemplate = useCallback((templateId: string) => {
        setPreviewTemplate(templateId);
    }, []);

    const handlePreview = useCallback(() => {
        if (previewTemplate) {
            window.open(`/${username}?preview=${previewTemplate}`, '_blank');
        }
    }, [previewTemplate, username]);

    const handleApply = useCallback(async () => {
        if (!previewTemplate || previewTemplate === selected) return;

        const template = TEMPLATES.find(t => t.id === previewTemplate);
        const config = disabledThemes[previewTemplate];
        const minTier = config?.minTier || template?.minTier || (template?.isPremium || template?.category === 'premium' ? 'pro' : 'free');

        const tiers = ["free", "pro", "proplus", "enterprise"];
        if (tiers.indexOf(minTier) > tiers.indexOf(tier)) {
            toast.error(t("themeGallery.premiumOnly") || `This theme is for ${minTier.toUpperCase()} users only`);
            return;
        }

        setIsLoading(true);
        try {
            const result = await updateDesignTemplate(previewTemplate);
            if (result.success) {
                setSelected(previewTemplate);
                toast.success(`${t("themeGallery.active")}: ${template?.name}`);
                setPreviewTemplate(null);
                onClose?.();
            } else {
                toast.error(t("public.common.error"));
            }
        } catch {
            toast.error(t("public.common.error"));
        } finally {
            setIsLoading(false);
        }
    }, [previewTemplate, selected, disabledThemes, tier, t, onClose]);

    const selectedTemplateInfo = useMemo(() => 
        previewTemplate ? TEMPLATES.find(t => t.id === previewTemplate) : null
    , [previewTemplate]);

    return (
        <div className="flex h-full flex-col overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/50 relative">
            <NoiseTexture />

            {/* --- HEADER --- */}
            <div className="z-10 flex flex-col gap-4 border-b border-zinc-200/50 bg-white/80 px-6 pt-6 pb-4 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/80 sticky top-0">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                            {t("themeGallery.title")}
                        </h2>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                            {t("themeGallery.chooseFrom").replace("{count}", TEMPLATES.length.toString())}
                        </p>
                    </div>
                    {onClose && (
                        <Button
                            onClick={onClose}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="space-y-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t("themeGallery.findStyle")}
                            className="h-11 w-full rounded-xl border-none bg-zinc-100 pl-10 pr-4 text-sm font-medium outline-none transition-all placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-zinc-800 dark:focus:bg-zinc-900"
                        />
                    </div>

                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 transform-gpu">
                        {CATEGORIES.map((cat) => {
                            const isActive = activeCategory === cat.id;
                            const Icon = cat.icon;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={cn(
                                        "relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all",
                                        isActive ? "text-white" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeCategoryPill"
                                            className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-white"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-2 mix-blend-exclusion">
                                        {cat.id === "premium" ? <Crown className="h-3.5 w-3.5 text-amber-500" /> : <Icon className="h-3.5 w-3.5" />}
                                        {t(`themeGallery.${cat.id}`)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* --- GRID CONTENT --- */}
            <div className="relative z-0 flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar transform-gpu">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 pb-32">
                    <AnimatePresence mode="popLayout">
                        {filteredTemplates.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template as TemplateType}
                                isSelected={selected === template.id}
                                isPreviewing={previewTemplate === template.id}
                                isPremiumUser={isPremium}
                                disabledConfig={disabledThemes[template.id]}
                                onSelect={handleSelectTemplate}
                                t={t}
                            />
                        ))}
                    </AnimatePresence>
                </div>

                {filteredTemplates.length === 0 && (
                    <div className="mt-12 flex flex-col items-center justify-center text-center opacity-60">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <Search className="h-6 w-6 text-zinc-400" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-white">{t("themeGallery.noThemesFound")}</h3>
                        <p className="mt-1 text-xs text-zinc-500">{t("themeGallery.trySearching")}</p>
                    </div>
                )}
            </div>

            {/* --- FLOATING ACTION ISLAND --- */}
            <AnimatePresence>
                {previewTemplate && selectedTemplateInfo && (
                    <div className="absolute bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
                        <motion.div
                            initial={{ y: 100, opacity: 0, scale: 0.9 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 100, opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", damping: 20, stiffness: 300 }}
                            className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-[2rem] border border-white/20 bg-zinc-900/90 p-2 pr-2.5 shadow-2xl backdrop-blur-xl dark:border-zinc-700/50 dark:bg-white/90 transform-gpu"
                        >
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[1.2rem] bg-zinc-800 ring-2 ring-white/10">
                                <div
                                    className="absolute inset-0 opacity-80"
                                    style={{ background: `linear-gradient(135deg, ${selectedTemplateInfo.colors[0]} 0%, ${selectedTemplateInfo.colors[1] || selectedTemplateInfo.colors[0]} 100%)` }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Palette className="h-5 w-5 text-white drop-shadow-md" />
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col overflow-hidden">
                                <span className="truncate text-sm font-bold text-white dark:text-zinc-900">
                                    {selectedTemplateInfo.name}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="truncate text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                                        {t("themeGallery.readyToActivate")}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pl-2 border-l border-white/10 dark:border-black/10">
                                <Button
                                    onClick={handlePreview}
                                    variant="ghost"
                                    size="icon"
                                    className="h-10 w-10 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white dark:text-zinc-500 dark:hover:bg-black/5 dark:hover:text-black"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                </Button>

                                <Button
                                    onClick={handleApply}
                                    disabled={isLoading || previewTemplate === selected || ((selectedTemplateInfo.isPremium || selectedTemplateInfo.category === 'premium') && !isPremium)}
                                    className={cn(
                                        "h-10 rounded-full px-5 text-xs font-bold transition-all hover:scale-105 active:scale-95",
                                        (selectedTemplateInfo.isPremium || selectedTemplateInfo.category === 'premium') && !isPremium
                                            ? "bg-amber-500 text-white hover:bg-amber-600"
                                            : "bg-lime-400 text-[#0B0B0C] hover:bg-lime-300 dark:bg-black dark:text-white dark:hover:bg-zinc-800"
                                    )}
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (selectedTemplateInfo.isPremium || selectedTemplateInfo.category === 'premium') && !isPremium ? (
                                        <Lock className="h-4 w-4" />
                                    ) : (
                                        t("themes.apply")
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
