"use client";

import { useState } from "react";
import { Globe, Check, ChevronDown, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { useLanguage, Language } from "@/components/LanguageProvider";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const LANGUAGES: { code: Language; name: string; flag: string }[] = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "tr", name: "Türkçe", flag: "🇹🇷" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "zh", name: "中文", flag: "🇨🇳" },
    { code: "ar", name: "العربية", flag: "🇸🇦" },
    { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
];

export function LanguageSelector() {
    const { language, setLanguage, t, enabledLanguages } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);

    const currentLang = LANGUAGES.find((l) => l.code === language);

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "relative rounded-full w-10 h-10 transition-all duration-300",
                        isOpen 
                            ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" 
                            : "bg-white/50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                    )}
                >
                    {/* Eğer bir dil seçiliyse bayrağı göster, yoksa Globe ikonunu */}
                    <span className="text-lg leading-none transform transition-transform duration-300 hover:scale-110">
                        {currentLang ? currentLang.flag : <Globe className="w-5 h-5" />}
                    </span>
                    
                    {/* Küçük bir indikator noktası */}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    </span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-56 p-2 rounded-[1.5rem] border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center gap-2 px-3 py-2 mb-1">
                    <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                        <Languages className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight">
                        {t("public.common.language") || "Select Language"}
                    </span>
                </div>

                <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800/50 mb-1" />

                {/* Language List */}
                <div className="space-y-1">
                    {LANGUAGES.map((lang) => {
                        const isActive = language === lang.code;
                        const isEnabled = enabledLanguages.includes(lang.code) || lang.code === "en";

                        return (
                            <DropdownMenuItem
                                key={lang.code}
                                disabled={!isEnabled}
                                onClick={() => {
                                    if (!isEnabled) return;
                                    setLanguage(lang.code);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 outline-none",
                                    isActive
                                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                                        : isEnabled 
                                            ? "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200"
                                            : "opacity-50 grayscale cursor-not-allowed hover:bg-transparent"
                                )}
                            >
                                <span className="text-xl shadow-sm rounded-sm overflow-hidden select-none">
                                    {lang.flag}
                                </span>
                                
                                <div className="flex flex-col flex-1">
                                    <span className={cn(
                                        "text-sm", 
                                        isActive ? "font-bold" : "font-medium"
                                    )}>
                                        {lang.name}
                                    </span>
                                    {!isEnabled && (
                                        <span className="text-[10px] text-zinc-500 font-medium">
                                            {t("public.common.comingSoon") || "Coming Soon"}
                                        </span>
                                    )}
                                </div>

                                {isActive && (
                                    <div className="p-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                        <Check className="w-3 h-3" />
                                    </div>
                                )}

                                {!isEnabled && (
                                    <div className="p-1">
                                        <Lock className="w-3 h-3 text-zinc-500" />
                                    </div>
                                )}
                            </DropdownMenuItem>
                        );
                    })}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
