"use client";

import { Brain, Code, Link2, Image, BarChart3, Lock } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface StorageWidgetProps {
    counts: {
        text: number;
        code: number;
        bookmark: number;
        image: number;
        chart: number;
    };
    limit: number;
    tier: string;
}

export function StorageWidget({ counts, limit, tier }: StorageWidgetProps) {
    const { t } = useLanguage();

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const percentage = Math.min((total / limit) * 100, 100);

    const blockTypes = [
        { key: "text", label: t("widgets.storage.text"), icon: Brain, color: "bg-blue-500" },
        { key: "code", label: t("widgets.storage.code"), icon: Code, color: "bg-emerald-500" },
        { key: "bookmark", label: t("widgets.storage.bookmarks"), icon: Link2, color: "bg-purple-500" },
        { key: "image", label: t("widgets.storage.images"), icon: Image, color: "bg-amber-500" },
        { key: "chart", label: t("widgets.storage.charts"), icon: BarChart3, color: "bg-pink-500" }
    ];

    return (
        <div className="rounded-[28px] bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-zinc-900 dark:text-white">{t("widgets.storage.title")}</h3>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {tier.toUpperCase()}
                </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">{total} {t("widgets.storage.blocks")}</span>
                    <span className="text-zinc-500">{limit} {t("widgets.storage.limit")}</span>
                </div>
                <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${percentage > 90 ? "bg-red-500" :
                            percentage > 70 ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>

            {/* Block Type Breakdown */}
            <div className="space-y-2">
                {blockTypes.map((type) => (
                    <div key={type.key} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${type.color}`} />
                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{type.label}</span>
                        </div>
                        <span className="text-sm font-medium">{counts[type.key as keyof typeof counts] || 0}</span>
                    </div>
                ))}
            </div>

            {percentage >= 80 && (
                <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 text-sm">
                        <Lock className="w-4 h-4" />
                        <span>{t("widgets.storage.upgrade")}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

