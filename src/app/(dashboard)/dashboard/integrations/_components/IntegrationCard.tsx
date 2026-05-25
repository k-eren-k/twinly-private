import { useState } from "react";
import { Loader2, Unplug, RefreshCw, ExternalLink, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export interface Integration {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    connected: boolean;
    username?: string;
    features: string[];
    connectUrl: string;
    onDisconnect: () => Promise<any>;
}

interface IntegrationCardProps {
    integration: Integration;
    isLoading: boolean;
    onConnect: () => void;
    onDisconnect: () => void;
    delay: number;
}

export function IntegrationCard({ integration, isLoading, onConnect, onDisconnect, delay }: IntegrationCardProps) {
    const { t } = useLanguage();

    return (
        <BentoCard delay={delay} className="flex flex-col h-full group">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div
                        className="flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 shadow-sm"
                        style={{ backgroundColor: `${integration.color}15` }}
                    >
                        {integration.icon}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{integration.name}</h3>
                        {integration.connected && (
                            <div className="flex items-center gap-1.5 mt-1">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{t("integrations.connected")}</span>
                            </div>
                        )}
                    </div>
                </div>

                {!integration.connected && (
                    <div className="h-2 w-2 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                )}
            </div>

            {/* Description */}
            <p className="text-sm text-zinc-500 mb-6 flex-grow leading-relaxed">
                {integration.description}
            </p>

            {/* Features Tag */}
            <div className="flex flex-wrap gap-2 mb-6">
                {integration.features.slice(0, 2).map((feature, i) => (
                    <span key={i} className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-1 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                        {feature}
                    </span>
                ))}
            </div>

            {/* User Info (if connected) */}
            {integration.connected && integration.username && (
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900/50">
                    <User className="h-4 w-4 text-zinc-400" />
                    <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">@{integration.username}</span>
                </div>
            )}

            {/* Actions */}
            <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800/50">
                {integration.connected ? (
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={onDisconnect}
                            disabled={isLoading}
                            className="flex-1 rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400 dark:hover:bg-red-900/20"
                        >
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unplug className="mr-2 h-4 w-4" />}
                            {t("integrations.disconnect")}
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => toast.info(t("public.common.loading") || "Refreshing...")}>
                            <RefreshCw className="h-4 w-4 text-zinc-400" />
                        </Button>
                    </div>
                ) : (
                    <Button
                        onClick={onConnect}
                        disabled={isLoading}
                        className="w-full rounded-xl text-white font-semibold shadow-lg transition-all hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]"
                        style={{ backgroundColor: integration.color, boxShadow: `0 4px 14px 0 ${integration.color}40` }}
                    >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="mr-2 h-4 w-4" />}
                        {t("integrations.connectService").replace("{service}", integration.name)}
                    </Button>
                )}
            </div>
        </BentoCard>
    );
}

