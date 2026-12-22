"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
    Key,
    RefreshCw,
    Trash2,
    Copy,
    Check,
    ShieldAlert,
    Info,
    Zap,
    Terminal,
    Lock,
    Crown,
    ExternalLink,
    Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ApiKeyData {
    hasKey: boolean;
    isPremium: boolean;
    limits: {
        minute: number;
        daily: number;
    };
    usage: {
        count: number;
    };
    apiKey?: string | null;
}

export function ApiKeyClient({ initialData }: { initialData: ApiKeyData }) {
    const { t } = useLanguage();
    const [data, setData] = useState<ApiKeyData>(initialData);
    const [isLoading, setIsLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showFullKey, setShowFullKey] = useState(false);
    const [realApiKey, setRealApiKey] = useState<string | null>(null);

    const fetchStatus = async () => {
        try {
            const res = await fetch("/api/user/apiKey");
            if (res.ok) {
                const updatedData = await res.json();
                setData(updatedData);
            }
        } catch (error) {
            console.error("Failed to fetch API key status");
        }
    };

    const generateKey = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/user/apiKey", { method: "POST" });
            const result = await res.json();
            if (res.ok) {
                setRealApiKey(result.apiKey);
                toast.success(t("apiKeys.generateSuccess") || "API Key generated successfully");
                await fetchStatus();
            } else {
                toast.error(result.error || "Failed to generate key");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const revokeKey = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/user/apiKey", { method: "DELETE" });
            if (res.ok) {
                setRealApiKey(null);
                toast.success(t("apiKeys.revokeSuccess") || "API Key revoked successfully");
                await fetchStatus();
            } else {
                const result = await res.json();
                toast.error(result.error || "Failed to revoke key");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        const keyToCopy = realApiKey || data.apiKey;
        if (keyToCopy) {
            navigator.clipboard.writeText(keyToCopy);
            setCopied(true);
            toast.success(t("apiKeys.copied") || "Copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!data.isPremium) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center bg-white dark:bg-zinc-950 rounded-[3rem] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6 animate-pulse">
                    <Lock className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-3xl font-black mb-4 tracking-tight">{t("apiKeys.proOnlyTitle") || "Unlock API Access"}</h2>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-md mb-8 leading-relaxed">
                    {t("apiKeys.proOnlyDesc") || "Integrate your AI digital twin into your own applications. Connect your brain to anywhere with our powerful REST API."}
                </p>
                <Button
                    asChild
                    className="h-14 px-10 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-[#0B0B0C] font-bold text-lg shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
                >
                    <a href="/pricing">
                        <Crown className="w-5 h-5 mr-2" />
                        {t("nav.upgradeToPro")}
                    </a>
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 bg-clip-text text-transparent bg-gradient-to-br from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500">
                        {t("nav.apiKeys")}
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-lg">
                        {t("apiKeys.heroSubtitle") || "Manage your access keys and integrate your AI digital twin with external platforms."}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-full border-zinc-200 dark:border-zinc-800" asChild>
                        <Link href="/dashboard/api-test">
                            <Play className="w-4 h-4 mr-2 opacity-60 text-indigo-500" />
                            {t("dashboard.apiTest") || "Test API"}
                        </Link>
                    </Button>
                    <Button variant="outline" className="rounded-full border-zinc-200 dark:border-zinc-800" asChild>
                        <a href="/docs/api" target="_blank">
                            <ExternalLink className="w-4 h-4 mr-2 opacity-60" />
                            {t("apiKeys.viewDocs") || "Documentation"}
                        </a>
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Key Management Card */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-black/5 backdrop-blur-xl">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                                <Key className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">{t("apiKeys.activeKey") || "Secret API Key"}</h3>
                                <p className="text-sm text-zinc-500">{t("apiKeys.keyNotice") || "Do not share your API key with anyone."}</p>
                            </div>
                        </div>

                        {data.hasKey || realApiKey ? (
                            <div className="space-y-6">
                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/50 flex items-center justify-between gap-4 font-mono text-sm group relative">
                                    <div className="flex-1 truncate text-zinc-600 dark:text-zinc-300">
                                        {realApiKey ? (
                                            realApiKey
                                        ) : (
                                            data.apiKey || "••••••••••••••••••••••••••••••••"
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="h-10 w-10 rounded-xl hover:bg-zinc-200/50 dark:hover:bg-zinc-800"
                                            onClick={copyToClipboard}
                                        >
                                            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                    {realApiKey && (
                                        <div className="absolute -top-3 -right-2 px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-lg animate-bounce">
                                            NEW KEY
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-3 pt-2">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="outline" className="rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800">
                                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                                                {t("apiKeys.regenerate") || "Regenerate Key"}
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="rounded-[2rem] p-8 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle className="text-2xl font-bold">{t("apiKeys.regenerateTitle") || "Regenerate API Key?"}</AlertDialogTitle>
                                                <AlertDialogDescription className="text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                                                    {t("apiKeys.regenerateDesc") || "This will immediately invalidate your current key. Any systems using it will stop working."}
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter className="mt-8 gap-3">
                                                <AlertDialogCancel className="rounded-full">{t("public.common.cancel")}</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={generateKey}
                                                    className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C]"
                                                >
                                                    {t("apiKeys.confirmRegenerate") || "Yes, Regenerate"}
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>

                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" className="rounded-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/10">
                                                <Trash2 className="w-4 h-4 mr-2" />
                                                {t("apiKeys.revoke") || "Revoke access"}
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="rounded-[2rem] p-8 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle className="text-2xl font-bold text-red-600">{t("apiKeys.revokeTitle") || "Revoke API access?"}</AlertDialogTitle>
                                                <AlertDialogDescription className="text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                                                    {t("apiKeys.revokeDesc") || "This will permanently delete your API key and stop all integrations."}
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter className="mt-8 gap-3">
                                                <AlertDialogCancel className="rounded-full">{t("public.common.cancel")}</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={revokeKey}
                                                    className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                                                >
                                                    {t("apiKeys.confirmRevoke") || "Revoke Key"}
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                                    <ShieldAlert className="w-8 h-8 text-zinc-400" />
                                </div>
                                <p className="text-zinc-500 mb-6">{t("apiKeys.noKey") || "You don't have an active API key yet."}</p>
                                <Button
                                    onClick={generateKey}
                                    disabled={isLoading}
                                    className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C] h-12 px-8"
                                >
                                    {isLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                                    {t("apiKeys.generateFirst") || "Generate First Key"}
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Quick Start Card */}
                    <div className="p-8 rounded-[2.5rem] bg-zinc-900 text-white border border-zinc-800 shadow-2xl overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
                        <div className="relative flex items-center gap-4 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <Terminal className="w-5 h-5 text-indigo-400" />
                            </div>
                            <h3 className="text-xl font-bold">{t("apiKeys.quickStart") || "Implementation"}</h3>
                        </div>

                        <div className="relative space-y-4">
                            <p className="text-zinc-400 text-sm">{t("apiKeys.usageDesc") || "Use the following cURL command to query your AI digital twin from any terminal or script."}</p>
                            <div className="p-5 rounded-2xl bg-black/40 border border-white/5 font-mono text-xs leading-relaxed text-zinc-300 group-hover:border-indigo-500/30 transition-colors">
                                <span className="text-blue-400">curl</span> -X POST https://myfolio.ai/api/v1/query \<br />
                                &nbsp; -H <span className="text-emerald-400">"Content-Type: application/json"</span> \<br />
                                &nbsp; -H <span className="text-emerald-400">"x-api-key: {realApiKey || data.apiKey || 'YOUR_API_KEY'}"</span> \<br />
                                &nbsp; -d <span className="text-amber-400">{`'{"question": "Who are you?" }'`}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Stats and Info */}
                <div className="space-y-8">
                    {/* Usage Limits Card */}
                    <div className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-black/5">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-500" />
                            {t("dashboard.apiUsage") || "API Usage"}
                        </h3>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-zinc-500 font-medium">{t("dashboard.apiLimits") || "Daily Limit"}</span>
                                    <span className="font-bold">{data.usage.count} / {data.limits.daily}</span>
                                </div>
                                <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000"
                                        style={{ width: `${Math.min(100, (data.usage.count / data.limits.daily) * 100)}%` }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/50">
                                    <span className="block text-xs text-zinc-400 mb-1">{t("apiKeys.minuteLimit") || "Minute Rate Limit"}</span>
                                    <span className="text-xl font-black">{data.limits.minute} <span className="text-xs font-normal text-zinc-500">reqs/min</span></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Support/Info Card */}
                    <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950 border border-zinc-100 dark:border-zinc-800 shadow-lg">
                        <div className="flex items-center gap-3 mb-4">
                            <Info className="w-5 h-5 text-zinc-400" />
                            <h3 className="font-bold">{t("apiKeys.needHelp") || "Need help?"}</h3>
                        </div>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
                            {t("apiKeys.helpDesc") || "Visit our documentation for more advanced use cases like streaming responses or integrating with Slack and Discord."}
                        </p>
                        <Button variant="outline" className="w-full rounded-2xl h-12" asChild>
                            <a href="/dashboard/support">
                                {t("nav.support")}
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

