"use client";

import { useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Clock, Database, Globe, RefreshCw, Server, Zap, Eye, EyeOff, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminAPIHealth, type APIHealthPayload } from "@/app/actions/admin-dashboard";

const getStatusColor = (status: string) => {
    switch (status) {
        case "active":
            return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
        case "rate_limited":
            return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
        case "error":
            return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
        default:
            return "bg-zinc-800/40 text-zinc-200 border border-zinc-700/60";
    }
};

const getStatusIcon = (status: string) => {
    switch (status) {
        case "active":
            return <CheckCircle2 className="w-3 h-3" />;
        case "rate_limited":
            return <Clock className="w-3 h-3" />;
        case "error":
            return <AlertCircle className="w-3 h-3" />;
        default:
            return <Zap className="w-3 h-3" />;
    }
};

const getServiceBadge = (status: string) => {
    switch (status) {
        case "operational":
            return "bg-emerald-500/10 text-emerald-400";
        case "degraded":
            return "bg-amber-500/10 text-amber-400";
        case "down":
            return "bg-rose-500/10 text-rose-400";
        default:
            return "bg-zinc-800/40 text-zinc-200";
    }
};

const formatTimestamp = (value?: string) => {
    if (!value) return "Unknown";
    try {
        return new Date(value).toLocaleString();
    } catch {
        return value;
    }
};

const formatRelativeTime = (value?: string) => {
    if (!value) return "Never";
    const diff = Date.now() - new Date(value).getTime();
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
};

const formatNumber = (value: number) => value.toLocaleString();

export function AIHealthClient({ initialData }: { initialData: APIHealthPayload }) {
    const [data, setData] = useState(initialData);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [refreshError, setRefreshError] = useState<string | null>(null);
    const [visibleKeys, setVisibleKeys] = useState<Record<number, boolean>>({});
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const toggleKeyVisibility = (idx: number) => {
        setVisibleKeys((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const copyToClipboard = (text: string, idx: number) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const refreshData = async () => {
        setIsRefreshing(true);
        setRefreshError(null);
        try {
            const result = await getAdminAPIHealth();
            setData(result);
        } catch (error) {
            console.error("Refresh failed:", error);
            setRefreshError("Unable to refresh API health at the moment.");
        } finally {
            setIsRefreshing(false);
        }
    };

    const uptimePercent =
        data.metrics.services.length > 0
            ? (
                  data.metrics.services.reduce((acc, service) => {
                      const parsed = parseFloat(service.uptime?.replace("%", "") ?? "100");
                      return acc + (Number.isFinite(parsed) ? parsed : 100);
                  }, 0) / data.metrics.services.length
              ).toFixed(2)
            : "100";

    const metricCards = [
        {
            label: "Total requests",
            value: formatNumber(data.metrics.requests.total),
            icon: Activity,
            accent: "text-indigo-500"
        },
        {
            label: "Requests / minute",
            value: data.metrics.requests.perMinute.toString(),
            icon: Globe,
            accent: "text-emerald-500"
        },
        {
            label: "Error rate",
            value: data.metrics.requests.errorRate,
            icon: Database,
            accent: "text-amber-500"
        },
        {
            label: "Avg. response",
            value: data.metrics.responseTime.average,
            icon: Clock,
            accent: "text-sky-500"
        }
    ];

    return (
        <div className="space-y-8">
            <div className="rounded-[2.5rem] border border-zinc-800/60 bg-zinc-950/60 p-6 shadow-lg shadow-black/40">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="rounded-2xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/30 p-3 text-white">
                            <Zap className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-wider text-zinc-500">API Health</p>
                            <p className="text-2xl font-semibold text-white">
                                {data.health.status === "healthy"
                                    ? "All systems operational"
                                    : data.health.status === "degraded"
                                    ? "Degraded services"
                                    : "Issues detected"}
                            </p>
                            <p className="text-sm text-zinc-400">{data.health.message}</p>
                            <p className="text-xs text-zinc-500">Last checked {formatTimestamp(data.health.lastCheck)}</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={refreshData} disabled={isRefreshing}>
                        <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>
                <p className="mt-4 text-xs text-zinc-500">Server timestamp: {formatTimestamp(data.health.timestamp)}</p>
                {refreshError && (
                    <p className="mt-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
                        {refreshError}
                    </p>
                )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {metricCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="rounded-[2rem] border border-zinc-800/60 bg-zinc-900/70 p-6">
                            <div className="flex items-center gap-4">
                                <div className={`rounded-2xl bg-white/10 p-3 ${card.accent}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-widest text-zinc-500">{card.label}</p>
                                    <p className="text-2xl font-semibold text-white">{card.value}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="space-y-4 rounded-[2rem] border border-zinc-800/60 bg-zinc-950/60 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-white">Monitored services</h3>
                        <p className="text-xs text-zinc-400">Average uptime {uptimePercent}%</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-full border border-zinc-800 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                        <Server className="w-3 h-3" />
                        {data.health.status}
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    {data.services.length === 0 ? (
                        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6 text-sm text-zinc-500">
                            No service data has been reported yet. The backend health monitor will populate this list automatically.
                        </div>
                    ) : (
                        data.services.map((service) => (
                            <div key={service.name} className="rounded-2xl border border-zinc-700/60 bg-black/40 p-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`rounded-full p-2 text-xs font-semibold uppercase tracking-widest ${getServiceBadge(service.status)}`}>
                                            <Server className="w-3 h-3" />
                                        </div>
                                        <div>
                                            <p className="text-base font-semibold text-white">{service.name}</p>
                                            <p className="text-xs text-zinc-400">{service.message || "Realtime status"}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">
                                        {service.status}
                                    </span>
                                </div>
                                <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
                                    <span>Latency {service.latency}</span>
                                    <span>Uptime {service.uptime || "100%"}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-zinc-800/60 bg-zinc-950/50 shadow-sm">
                <div className="flex flex-col gap-1 px-6 py-4 border-b border-zinc-800/60">
                    <h3 className="text-lg font-semibold text-white">Top endpoints</h3>
                    <p className="text-xs text-zinc-400">Requests by endpoint and average response time.</p>
                </div>
                <div className="divide-y divide-zinc-900">
                    {data.endpoints.length === 0 ? (
                        <div className="p-6 text-sm text-zinc-500">
                            The backend has not recorded any endpoint traffic yet. Keep an eye on your busiest routes here once traffic spikes.
                        </div>
                    ) : (
                        data.endpoints.slice(0, 8).map((endpoint) => (
                            <div key={endpoint.endpoint} className="flex items-center justify-between px-6 py-4">
                                <div>
                                    <p className="font-semibold text-white">{endpoint.endpoint}</p>
                                    <p className="text-xs text-zinc-500">Avg {endpoint.avgTime}ms</p>
                                </div>
                                <span className="text-xs font-bold text-emerald-400">{endpoint.count} calls</span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="space-y-4 rounded-[2rem] border border-zinc-800/60 bg-zinc-950/60 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-white">AI key rotation & Multi-Agent pool</h3>
                        <p className="text-xs text-zinc-400">Gemini API keys tracked for availability, specialized agent roles, and rate limit states.</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.3em] text-zinc-500">{data.aiKeys.length} keys active</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {data.aiKeys.length === 0 ? (
                        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6 text-sm text-zinc-500">
                            AI key pool is empty. Configure your Google API keys to monitor usage.
                        </div>
                    ) : (
                        data.aiKeys.map((key: any) => (
                            <div key={key.index} className="rounded-2xl border border-zinc-800/60 bg-black/40 p-5 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-indigo-400">{key.role || `Key ${key.index + 1}`}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <p className="text-sm font-mono text-zinc-300">
                                                    {visibleKeys[key.index] ? (key.key || "No key data") : key.keyMasked}
                                                </p>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => toggleKeyVisibility(key.index)}
                                                        className="text-zinc-500 hover:text-white p-1 rounded transition-colors"
                                                        title={visibleKeys[key.index] ? "Hide Key" : "Show Key"}
                                                    >
                                                        {visibleKeys[key.index] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                                    </button>
                                                    <button
                                                        onClick={() => copyToClipboard(key.key || "", key.index)}
                                                        className="text-zinc-500 hover:text-white p-1 rounded transition-colors"
                                                        title="Copy Key"
                                                        disabled={!key.key}
                                                    >
                                                        {copiedIndex === key.index ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] ${getStatusColor(key.status)}`}>
                                            {getStatusIcon(key.status)}
                                            {key.status}
                                        </span>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-4 text-xs text-zinc-400 border-t border-zinc-900 pt-3">
                                        <div>
                                            <p className="text-[10px] uppercase tracking-wide text-zinc-500">Today Requests</p>
                                            <p className="text-sm text-white">{key.requests}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase tracking-wide text-zinc-500">Errors</p>
                                            <p className="text-sm text-rose-400">{key.errors}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 grid grid-cols-1 text-xs text-zinc-500">
                                        <div className="flex justify-between">
                                            <span>RPM Limit (Est.)</span>
                                            <span className="text-zinc-400">15 RPM</span>
                                        </div>
                                        <div className="flex justify-between mt-1">
                                            <span>Daily Limit (Est.)</span>
                                            <span className="text-zinc-400">1,500 RPD</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 border-t border-zinc-900 pt-3">
                                    <p className="text-[10px] uppercase tracking-[0.1em] text-zinc-500">
                                        Last active: <span className="text-zinc-300">{formatRelativeTime(key.lastUsed ?? undefined)}</span>
                                    </p>
                                    {key.errorMessage && (
                                        <div className="mt-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-2.5 py-1.5 text-[11px] text-rose-400 font-mono break-all">
                                            {key.errorMessage}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
