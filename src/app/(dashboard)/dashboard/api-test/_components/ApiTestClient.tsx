"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import {
    Terminal,
    Send,
    Key,
    Play,
    Copy,
    Check,
    AlertCircle,
    Brain,
    Loader2,
    Code2,
    Zap,
    Shield,
    Eye,
    EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export function ApiTestClient({ initialKey }: { initialKey: string | null }) {
    const { t } = useLanguage();
    const [apiKey, setApiKey] = useState(initialKey || "");
    const [question, setQuestion] = useState("Who are you?");
    const [response, setResponse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showKey, setShowKey] = useState(false);

    const handleTest = async () => {
        if (!apiKey) {
            toast.error(t("apiKeys.noKey") || "Please provide an API key");
            return;
        }

        setIsLoading(true);
        setResponse(null);

        try {
            const res = await fetch("/api/v1/query", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": apiKey
                },
                body: JSON.stringify({ question })
            });

            const data = await res.json();
            setResponse({
                status: res.status,
                statusText: res.statusText,
                data: data
            });

            if (res.ok) {
                toast.success(t("dashboard.apiTestSuccess") || "Success!");
            } else {
                toast.error(data.error || t("dashboard.apiTestFailed") || "Request failed");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            setResponse({
                status: "Error",
                error: error instanceof Error ? error.message : "Network error"
            });
        } finally {
            setIsLoading(false);
        }
    };

    const copyResponse = () => {
        if (response) {
            navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
            setCopied(true);
            toast.success(t("apiKeys.copied") || "Copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 bg-clip-text text-transparent bg-gradient-to-br from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500">
                    {t("dashboard.apiTest") || "API Test Debugger"}
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-lg">
                    {t("dashboard.apiTestDesc") || "Test your API key and see how your AI digital twin responds to external queries."}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Request Panel */}
                <div className="space-y-6">
                    <Card className="bg-white dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                {t('dashboard.apiTest')}
                            </CardTitle>
                            <CardDescription>
                                {t('dashboard.apiTestDesc')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="apiKey">{t('apiKeys.activeKey')}</Label>
                                    <div className="relative">
                                        <Input
                                            id="apiKey"
                                            type={showKey ? "text" : "password"}
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            placeholder="sk_..."
                                            className="pr-10 bg-black/5 dark:bg-black/20 border-zinc-200 dark:border-white/10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                                            onClick={() => setShowKey(!showKey)}
                                        >
                                            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="question">{t('dashboard.apiTestRequest')}</Label>
                                    <div className="relative">
                                        <Input
                                            id="question"
                                            value={question}
                                            onChange={(e) => setQuestion(e.target.value)}
                                            placeholder="Ask a question to your twin..."
                                            className="bg-black/5 dark:bg-black/20 border-zinc-200 dark:border-white/10"
                                            onKeyDown={(e) => e.key === 'Enter' && handleTest()}
                                        />
                                    </div>
                                </div>

                                <Button
                                    onClick={handleTest}
                                    disabled={isLoading || !apiKey || !question}
                                    className="w-full bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-white/90 font-medium transition-all active:scale-[0.98]"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            {t('dashboard.apiTestRun')}...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            {t('dashboard.apiTestRun')}
                                        </>
                                    )}
                                </Button>
                            </div>

                            {/* Environment Info */}
                            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-600 dark:text-blue-400 space-y-1">
                                <p className="font-bold flex items-center gap-1.5">
                                    <Shield className="w-3 h-3" />
                                    {t('dashboard.apiTestEnvNote')}
                                </p>
                                <p className="opacity-80">
                                    {t('dashboard.apiTestEnvDesc')}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Response Panel */}
                <Card className="bg-zinc-950 border-zinc-800 shadow-2xl relative overflow-hidden group flex flex-col h-[500px]">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 py-4">
                        <div className="space-y-1">
                            <CardTitle className="text-sm font-medium flex items-center gap-2 text-zinc-100">
                                <Terminal className="w-4 h-4 text-emerald-400" />
                                {t('dashboard.apiTestResponse')}
                                {isLoading && <Loader2 className="w-3 h-3 animate-spin text-white/40" />}
                            </CardTitle>
                        </div>
                        {response && (
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-white/10"
                                onClick={copyResponse}
                            >
                                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden relative">
                        <ScrollArea className="h-full w-full font-mono text-xs">
                            <div className="p-6">
                                {response ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${response.status < 400 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {response.status} {response.statusText}
                                            </span>
                                        </div>
                                        <pre className="text-zinc-300 whitespace-pre-wrap">
                                            {JSON.stringify(response.data, null, 2)}
                                        </pre>
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600 text-center space-y-3">
                                        <Terminal className="w-8 h-8 opacity-20" />
                                        <p className="text-xs">{t('dashboard.apiTestWaiting')}</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

