"use client";

import * as React from "react";
import { ChevronDown, Check, Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage, type Language } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils"; // Eğer cn fonksiyonunuz yoksa silip template literal kullanabilirsiniz

const languages: { code: Language; name: string; nativeName: string; flag: string }[] = [
    { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
    { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷" },
    { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷" },
    { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸" },
    { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
    { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦" },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
];

interface LanguageSelectorProps {
    variant?: "default" | "minimal" | "outline";
    className?: string;
}

export function LanguageSelector({ variant = "default", className }: LanguageSelectorProps) {
    const { language, setLanguage, enabledLanguages, t } = useLanguage();
    const [open, setOpen] = React.useState(false);
    const currentLang = languages.find(l => l.code === language) || languages[0];

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                        "relative gap-2 transition-all duration-200",
                        // Minimal varyant
                        variant === "minimal" && "h-8 w-8 px-0 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800",
                        // Default varyant (İkon + Kod)
                        variant === "default" && "h-9 px-3 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700",
                        // Outline varyant (Daha belirgin)
                        variant === "outline" && "h-9 px-3 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:bg-zinc-50",
                        className
                    )}
                >
                    <span className="text-lg leading-none filter drop-shadow-sm">{currentLang.flag}</span>
                    
                    {variant !== "minimal" && (
                        <>
                            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wide">
                                {currentLang.code}
                            </span>
                            <ChevronDown 
                                className={cn(
                                    "h-3 w-3 text-zinc-400 transition-transform duration-300",
                                    open && "rotate-180"
                                )} 
                            />
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>

           <DropdownMenuContent 
                align="end" 
                sideOffset={8}
                // MENÜ KISMI (Yeni Dar/Slim Yapı Korundu):
                // w-[230px] (dar), rounded-[24px] (yumuşak), p-1.5 (kompakt)
                className="w-[230px] p-1.5 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border border-black/5 dark:border-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] rounded-[24px]"
            >
                <div className="px-3 py-2 flex items-center justify-between opacity-50">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                        Select Language
                    </span>
                </div>
                
                <div className="flex flex-col gap-0.5">
                    {languages.map((lang) => {
                        const isSelected = language === lang.code;
                        const isEnabled = enabledLanguages.includes(lang.code) || lang.code === "en";

                        return (
                            <DropdownMenuItem
                                key={lang.code}
                                disabled={!isEnabled}
                                onClick={() => {
                                    if (!isEnabled) return;
                                    setLanguage(lang.code);
                                }}
                                className={cn(
                                    // Liste Elemanları: Kompakt yükseklik (py-2)
                                    "flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors outline-none",
                                    isSelected 
                                        ? "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100" 
                                        : isEnabled
                                            ? "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-200"
                                            : "opacity-50 grayscale cursor-not-allowed hover:bg-transparent"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-xl leading-none filter drop-shadow-sm">
                                        {lang.flag}
                                    </span>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5">
                                            <span className={cn(
                                                "text-xs font-semibold leading-none",
                                                isSelected ? "text-zinc-900 dark:text-white" : "text-zinc-700 dark:text-zinc-300"
                                            )}>
                                                {lang.nativeName}
                                            </span>
                                            {!isEnabled && <Lock className="h-2.5 w-2.5 text-zinc-500" />}
                                        </div>
                                        <span className="text-[9px] font-medium text-zinc-400 mt-0.5">
                                            {lang.name} {!isEnabled && `(${t("public.common.comingSoon") || "Coming Soon"})`}
                                        </span>
                                    </div>
                                </div>
                                
                                {isSelected && (
                                    <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-white" />
                                )}
                            </DropdownMenuItem>
                        );
                    })}
                </div>
                
                <DropdownMenuSeparator className="my-1.5 bg-zinc-100 dark:bg-zinc-800/50 mx-2" />
                
                <div className="px-2.5 py-1.5 flex items-center gap-2 opacity-60">
                    <Globe className="w-3 h-3 text-zinc-500" />
                    <span className="text-[10px] font-medium text-zinc-500">Region: Auto</span>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
