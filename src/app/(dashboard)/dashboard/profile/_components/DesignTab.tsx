"use client";

import { useFormContext } from "react-hook-form";
import { TEMPLATES } from "@/lib/themes";
import { getGlobalSettings } from "@/app/actions/admin-settings";
import { BentoCard } from "./BentoCard";
import { cn } from "@/lib/utils";
import { Check, Lock, Palette, Search } from "lucide-react";
import { useState, useEffect } from "react";

export function DesignTab({ tier }: { tier: string }) {
    const { setValue, watch } = useFormContext();
    const currentTemplate = watch("designTemplate") || "blockpixel";
    const [searchTerm, setSearchTerm] = useState("");
    const [disabledThemes, setDisabledThemes] = useState<string[]>([]);

    useEffect(() => {
        getGlobalSettings().then(settings => {
            const configs = settings.disabledThemes as Record<string, any>;
            const disabledIds = Object.keys(configs).filter(id => configs[id]?.isDisabled);
            setDisabledThemes(disabledIds);
        }).catch(() => { });
    }, []);

    const filteredTemplates = TEMPLATES.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <BentoCard>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                <Palette className="w-5 h-5 text-blue-500" />
                                Appearance
                            </h3>
                            <p className="text-xs text-zinc-500">Select a design template for your public profile</p>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search themes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs border-none focus:ring-1 focus:ring-blue-500/50 outline-none w-48"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                        {filteredTemplates.map((template) => {
                            const isSelected = currentTemplate === template.id;
                            const isDisabled = disabledThemes.includes(template.id);
                            const isPremium = template.isPremium || template.category === 'premium';
                            const canUse = !isPremium || tier !== 'free';

                            return (
                                <button
                                    key={template.id}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => {
                                        if (canUse && !isDisabled) {
                                            setValue("designTemplate", template.id, { shouldDirty: true });
                                        }
                                    }}
                                    className={cn(
                                        "group relative flex flex-col text-left rounded-[24px] border-2 transition-all p-4 overflow-hidden",
                                        isSelected
                                            ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10"
                                            : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700",
                                        isDisabled && "opacity-50 grayscale cursor-not-allowed"
                                    )}
                                >
                                    {/* Preview Block */}
                                    <div className="aspect-[4/3] rounded-xl mb-4 p-3 relative overflow-hidden" style={{ background: template.colors[0] }}>
                                        <div className="w-full h-2 rounded-full mb-2 opacity-20" style={{ background: template.colors[1] }} />
                                        <div className="w-full h-2 rounded-full mb-8 opacity-20" style={{ background: template.colors[2] }} />
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="h-12 rounded-lg opacity-40 shadow-sm" style={{ background: template.colors[1] }} />
                                            <div className="h-12 rounded-lg opacity-40 shadow-sm" style={{ background: template.colors[2] }} />
                                        </div>

                                        {isSelected && (
                                            <div className="absolute inset-0 bg-blue-500/20 backdrop-blur-[1px] flex items-center justify-center">
                                                <div className="w-8 h-8 rounded-full bg-white dark:bg-blue-600 flex items-center justify-center shadow-lg animate-in zoom-in-50">
                                                    <Check className="w-5 h-5 text-blue-600 dark:text-white" />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-bold truncate dark:text-white">{template.name}</span>
                                            {isPremium && (
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1">
                                                    <Lock className="w-2.5 h-2.5" />
                                                    PRO
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-zinc-500 line-clamp-1">{template.description}</p>
                                    </div>

                                    {isDisabled && (
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-white transform -rotate-12 px-2 py-1 border border-white">Unavailable</span>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </BentoCard>
        </div>
    );
}
