"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
    ArrowLeft,
    CheckCircle,
    AlertTriangle,
    XCircle,
    Clock,
    Activity,
    Server,
    Database,
    Globe,
    Shield,
    ArrowUp,
    RefreshCw,
    Wifi,
    WifiOff,
    ChevronRight
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
// FIX 1: Import 'Variants' type
import { motion, AnimatePresence, useScroll, useSpring, Variants } from "framer-motion";
import {
    statusApi,
    ServiceStatus,
    MetricsResponse,
    DetailedHealthResponse,
    HistoryResponse
} from "@/lib/StatusApiClient";

// --- CONFIG ---
const REFRESH_INTERVAL = 10000; // 10 seconds

// --- ANIMATION VARIANTS ---
// FIX 2: Apply the 'Variants' type annotation
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
};

// FIX 3: Apply the 'Variants' type annotation here as well
const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", stiffness: 100, damping: 20 }
    }
};

// --- COMPONENTS ---
function BackgroundGlow() {
    return (
        <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-[100%] blur-[120px] bg-emerald-500/5 dark:bg-emerald-500/10" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>
    );
}

function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const [isVisible, setIsVisible] = useState(false);
    const scalePath = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

    useEffect(() => {
        return scrollYProgress.on("change", (latest) => setIsVisible(latest > 0.05));
    }, [scrollYProgress]);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-white dark:bg-zinc-900 rounded-full shadow-2xl border border-zinc-200 dark:border-zinc-800"
                >
                    <svg className="absolute w-full h-full -rotate-90 p-1" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" pathLength="1" className="stroke-zinc-200 dark:stroke-zinc-800 fill-none stroke-[3px]" />
                        <motion.circle cx="50" cy="50" r="45" pathLength="1" className="stroke-emerald-600 fill-none stroke-[3px]" style={{ pathLength: scalePath }} />
                    </svg>
                    <ArrowUp className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}

// Connection status indicator
function ConnectionStatus({ isConnected, lastUpdate }: { isConnected: boolean; lastUpdate: Date | null }) {
    const { t } = useLanguage();
    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${isConnected
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
            : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
            }`}>
            {isConnected ? (
                <>
                    <Wifi className="w-3 h-3" />
                    <span>{t("public.status.live")}</span>
                    {lastUpdate && (
                        <span className="opacity-60">
                            • {t("public.status.updated", { time: formatTimeAgo(lastUpdate, t) })}
                        </span>
                    )}
                </>
            ) : (
                <>
                    <WifiOff className="w-3 h-3" />
                    <span>{t("public.status.disconnected")}</span>
                </>
            )}
        </div>
    );
}

// Format time ago
function formatTimeAgo(date: Date, t: (key: string, data?: any) => string): string {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 5) return t("public.status.justNow");
    if (seconds < 60) return t("public.status.secondsAgo", { count: seconds });
    const minutes = Math.floor(seconds / 60);
    return t("public.status.minutesAgo", { count: minutes });
}

// Parse latency string to number
function parseLatency(latency: string): number {
    return parseInt(latency.replace('ms', '')) || 0;
}

// Service status icon
function ServiceStatusIcon({ status }: { status: string }) {
    switch (status) {
        case 'operational':
            return <CheckCircle className="w-5 h-5 text-emerald-500" />;
        case 'degraded':
            return <AlertTriangle className="w-5 h-5 text-amber-500" />;
        case 'down':
            return <XCircle className="w-5 h-5 text-red-500" />;
        default:
            return <Clock className="w-5 h-5 text-zinc-400" />;
    }
}

// Uptime mini chart
function UptimeChart({ history }: { history?: Array<{ time: number; up: boolean }> }) {
    const bars = history?.slice(-20) || [];
    if (bars.length === 0) {
        // Show placeholder bars
        return (
            <div className="hidden md:flex gap-0.5">
                {[...Array(20)].map((_, i) => (
                    <div key={i} className="h-6 w-1 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                ))}
            </div>
        );
    }

    return (
        <div className="hidden md:flex gap-0.5">
            {bars.map((bar, i) => (
                <div
                    key={i}
                    className={`h-6 w-1 rounded-full transition-colors ${bar.up ? 'bg-emerald-500/40 hover:bg-emerald-500' : 'bg-red-500/40 hover:bg-red-500'
                        }`}
                    title={new Date(bar.time).toLocaleTimeString()}
                />
            ))}
        </div>
    );
}

// Response time chart (simple bar visualization)
function ResponseTimeChart({ history }: { history: Array<{ timestamp: number; avgTime: number }> }) {
    const { t } = useLanguage();
    if (history.length === 0) {
        return (
            <div className="h-24 flex items-end justify-between gap-1 px-4">
                <p className="text-sm text-zinc-500 w-full text-center">{t("public.status.noData")}</p>
            </div>
        );
    }

    const maxTime = Math.max(...history.map(h => h.avgTime), 1);

    return (
        <div className="h-24 flex items-end justify-between gap-1 px-4">
            {history.slice(-60).map((point, i) => {
                const height = Math.max((point.avgTime / maxTime) * 100, 5);
                const isHigh = point.avgTime > 200;
                return (
                    <div
                        key={i}
                        className={`flex-1 min-w-[3px] max-w-3 rounded-t transition-all hover:opacity-80 ${isHigh ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                        style={{ height: `${height}%` }}
                        title={`${point.avgTime}ms at ${new Date(point.timestamp).toLocaleTimeString()}`}
                    />
                );
            })}
        </div>
    );
}

function StatusContent() {
    const { t } = useLanguage();
    // State
    const [isLoading, setIsLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(false);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Data
    const [health, setHealth] = useState<DetailedHealthResponse | null>(null);
    const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
    const [history, setHistory] = useState<HistoryResponse | null>(null);
    const [services, setServices] = useState<ServiceStatus[]>([]);

    // Fetch all data
    const fetchData = useCallback(async (showRefreshIndicator = false) => {
        if (showRefreshIndicator) setIsRefreshing(true);

        try {
            // Check if backend is available
            const available = await statusApi.isBackendAvailable();
            setIsConnected(available);

            if (available) {
                // Fetch all data in parallel
                const [healthData, metricsData, historyData, servicesData] = await Promise.all([
                    statusApi.getDetailedHealth(),
                    statusApi.getMetrics(),
                    statusApi.getHistory(60),
                    statusApi.getServices()
                ]);

                setHealth(healthData);
                setMetrics(metricsData);
                setHistory(historyData);
                setServices(servicesData.services);
                setLastUpdate(new Date());
            }
        } catch (error) {
            console.error('Failed to fetch status data:', error);
            setIsConnected(false);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    // Initial fetch and polling
    useEffect(() => {
        fetchData();
        const interval = setInterval(() => fetchData(), REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchData]);

    // Calculate stats
    const allOperational = health?.summary?.down === 0 && health?.summary?.degraded === 0;
    const overall90DayUptime = metrics?.services?.length
        ? (metrics.services.reduce((acc, s) => acc + (parseFloat(s.uptime || '100') || 0), 0) / metrics.services.length).toFixed(3)
        : '99.99';

    // Display metrics
    const displayMetrics = [
        {
            key: "uptime",
            label: t("public.status.overallUptime"),
            value: metrics ? overall90DayUptime + '%' : '--',
            icon: Server,
            color: "text-emerald-500"
        },
        {
            key: "latency",
            label: t("public.status.responseTime"),
            value: metrics?.responseTime?.average || '--',
            icon: Activity,
            color: "text-blue-500"
        },
        {
            key: "requests",
            label: "Requests/min",
            value: metrics?.requests?.perMinute?.toString() || '--',
            icon: Globe,
            color: "text-indigo-500"
        },
        {
            key: "errors",
            label: "Error Rate",
            value: metrics?.requests?.errorRate || '--',
            icon: Database,
            color: "text-purple-500"
        },
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 overflow-x-hidden selection:bg-emerald-100 dark:selection:bg-emerald-900/30 flex flex-col">
            <BackgroundGlow />

            <div className="relative z-10 flex-grow">
                <PublicNavbar />

                <main className="pt-40 pb-20 md:pt-60 md:pb-32">
                    {/* Hero Section */}
                    <motion.section
                        initial="hidden" animate="visible" variants={containerVariants}
                        className="container mx-auto px-4 mb-20 max-w-5xl"
                    >
                        <motion.div variants={itemVariants} className="flex items-center justify-between mb-8">
                            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-emerald-600 transition-colors group">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                {t("public.status.backToHome")}
                            </Link>
                            <div className="flex items-center gap-3">
                                <ConnectionStatus isConnected={isConnected} lastUpdate={lastUpdate} />
                                <button
                                    onClick={() => fetchData(true)}
                                    disabled={isRefreshing}
                                    className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
                                    title="Refresh"
                                >
                                    <RefreshCw className={`w-4 h-4 text-zinc-500 ${isRefreshing ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        </motion.div>

                        <div className="max-w-3xl">
                            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 mb-6 backdrop-blur-sm">
                                <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                                    {isConnected ? t("public.status.monitoring") : t("public.status.monitoringOffline")}
                                </span>
                            </motion.div>

                            <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
                                {t("public.status.title").split(' ')[0]} <span className="text-zinc-400 dark:text-zinc-600">{t("public.status.title").split(' ')[1]}</span>
                            </motion.h1>

                            {/* Overall Status Card */}
                            <motion.div
                                variants={itemVariants}
                                className={`p-8 rounded-[2.5rem] border flex flex-col md:flex-row items-center justify-between gap-6 ${isLoading
                                    ? "bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200/50 dark:border-zinc-800/50 animate-pulse"
                                    : allOperational
                                        ? "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200/50 dark:border-emerald-800/50 shadow-2xl shadow-emerald-500/5"
                                        : "bg-amber-50/50 dark:bg-amber-900/10 border-amber-200/50 dark:border-amber-800/50"
                                    } backdrop-blur-sm`}
                            >
                                <div className="flex items-center gap-6">
                                    <div className="relative flex h-16 w-16 items-center justify-center">
                                        {!isLoading && (
                                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-20 ${allOperational ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                                        )}
                                        <div className={`relative inline-flex rounded-full h-12 w-12 items-center justify-center shadow-lg ${isLoading ? 'bg-zinc-400' : allOperational ? 'bg-emerald-500' : 'bg-amber-500'
                                            }`}>
                                            {isLoading ? (
                                                <Clock className="text-white w-7 h-7 animate-pulse" />
                                            ) : allOperational ? (
                                                <CheckCircle className="text-white w-7 h-7" />
                                            ) : (
                                                <AlertTriangle className="text-white w-7 h-7" />
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold mb-1">
                                            {isLoading
                                                ? t("public.status.checking")
                                                : allOperational
                                                    ? t("public.status.allOperational")
                                                    : (health?.summary?.degraded ? t("public.status.degraded", { count: health.summary.degraded }) : "") +
                                                    (health?.summary?.degraded && health?.summary?.down ? ", " : "") +
                                                    (health?.summary?.down ? t("public.status.down", { count: health.summary.down }) : "")
                                            }
                                        </h2>
                                        <p className="text-sm font-medium text-zinc-500">
                                            {isLoading
                                                ? t("public.status.fetching")
                                                : lastUpdate
                                                    ? t("public.status.lastChecked", { time: lastUpdate.toLocaleTimeString() })
                                                    : t("public.status.unableToConnect")
                                            }
                                        </p>
                                    </div>
                                </div>
                                <div className="hidden md:block h-12 w-px bg-zinc-200 dark:bg-zinc-800" />
                                <div className="flex flex-col items-center md:items-end">
                                    <span className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-1">{t("public.status.overallUptime")}</span>
                                    <span className="text-2xl font-black text-emerald-500 tracking-tighter">
                                        {isLoading ? '--' : overall90DayUptime}%
                                    </span>
                                </div>
                            </motion.div>
                        </div>
                    </motion.section>

                    {/* Metrics Grid */}
                    <motion.section
                        initial="hidden" whileInView="visible" viewport={{ once: true }}
                        variants={containerVariants}
                        className="container mx-auto px-4 mb-24 max-w-5xl"
                    >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {displayMetrics.map(m => {
                                const Icon = m.icon;
                                return (
                                    <motion.div
                                        key={m.key} variants={itemVariants}
                                        className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500/50 transition-all group"
                                    >
                                        <div className={`w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                            <Icon className={`w-5 h-5 ${m.color}`} />
                                        </div>
                                        <p className="text-2xl font-black tracking-tight mb-1">{m.value}</p>
                                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">{m.label}</p>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.section>

                    {/* Response Time Chart */}
                    <motion.section
                        initial="hidden" whileInView="visible" viewport={{ once: true }}
                        variants={containerVariants}
                        className="container mx-auto px-4 mb-24 max-w-5xl"
                    >
                        <motion.div variants={itemVariants} className="p-8 rounded-[2rem] bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold flex items-center gap-3">
                                    <Activity className="w-5 h-5 text-indigo-500" />
                                    {t("public.status.responseTime")}
                                </h2>
                                <div className="flex items-center gap-4 text-xs font-bold text-zinc-400">
                                    <span className="flex items-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500" /> {t("public.status.normal")}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-amber-500" /> {t("public.status.elevated")}
                                    </span>
                                </div>
                            </div>
                            <ResponseTimeChart history={history?.responseTimeHistory || []} />
                            {metrics && (
                                <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-lg font-bold">{metrics.responseTime.p50}</p>
                                        <p className="text-xs text-zinc-500 font-medium">P50</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold">{metrics.responseTime.p95}</p>
                                        <p className="text-xs text-zinc-500 font-medium">P95</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold">{metrics.responseTime.p99}</p>
                                        <p className="text-xs text-zinc-500 font-medium">P99</p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </motion.section>

                    {/* Services Detailed Status */}
                    <motion.section
                        initial="hidden" whileInView="visible" viewport={{ once: true }}
                        variants={containerVariants}
                        className="container mx-auto px-4 mb-24 max-w-5xl"
                    >
                        <div className="flex items-center justify-between mb-8 px-2">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <Server className="w-6 h-6 text-zinc-400" />
                                {t("public.status.systemServices")}
                            </h2>
                            <div className="flex gap-4 text-[10px] font-bold text-zinc-400 uppercase">
                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> {t("public.status.operational")}</span>
                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" /> {t("public.status.degraded_label")}</span>
                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /> {t("public.status.down_label")}</span>
                            </div>
                        </div>

                        <div className="grid gap-4">
                            {isLoading ? (
                                // Loading skeleton
                                [...Array(4)].map((_, i) => (
                                    <div key={i} className="flex items-center justify-between p-6 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 animate-pulse">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                                            <div>
                                                <div className="h-5 w-32 bg-zinc-200 dark:bg-zinc-700 rounded mb-2" />
                                                <div className="h-3 w-20 bg-zinc-200 dark:bg-zinc-700 rounded" />
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : services.length > 0 ? (
                                services.map(service => (
                                    <motion.div
                                        key={service.name} variants={itemVariants}
                                        className="flex items-center justify-between p-6 rounded-[2rem] bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-full ${service.status === 'operational' ? 'bg-emerald-500/10' :
                                                service.status === 'degraded' ? 'bg-amber-500/10' : 'bg-red-500/10'
                                                }`}>
                                                <ServiceStatusIcon status={service.status} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold">{service.name}</h3>
                                                <p className="text-xs text-zinc-500 font-medium">
                                                    {service.latency} • {service.uptime || '100%'} {t("public.status.uptime")}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Mini Uptime Visualization */}
                                        <UptimeChart history={service.uptimeChart} />

                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${service.status === "operational"
                                            ? "bg-emerald-500/10 text-emerald-600"
                                            : service.status === "degraded"
                                                ? "bg-amber-500/10 text-amber-600"
                                                : "bg-red-500/10 text-red-600"
                                            }`}>
                                            {(() => {
                                                const labelKey = `public.status.${service.status}_label`;
                                                const translated = t(labelKey);
                                                if (translated !== labelKey) return translated;
                                                const fallbackKey = `public.status.${service.status}`;
                                                const fallbackTranslated = t(fallbackKey);
                                                return fallbackTranslated !== fallbackKey ? fallbackTranslated : service.status;
                                            })()}
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="p-8 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 text-center">
                                    <p className="text-zinc-500">
                                        {isConnected ? t("public.status.noServices") : t("public.status.backendOffline")}
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.section>

                    {/* Subscribe Modern Section */}
                    <motion.section
                        initial="hidden" whileInView="visible" viewport={{ once: true }}
                        variants={containerVariants}
                        className="container mx-auto px-4 max-w-5xl"
                    >
                        <div className="p-10 md:p-16 rounded-[3rem] bg-zinc-900 dark:bg-zinc-900 border border-zinc-800 text-center relative overflow-hidden shadow-2xl shadow-indigo-500/10">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />
                            <Shield className="w-12 h-12 text-indigo-500 mx-auto mb-6" />
                            <h3 className="text-3xl font-bold text-white mb-3">{t("public.status.stayInformed")}</h3>
                            <p className="text-zinc-400 mb-10 max-w-sm mx-auto font-medium">{t("public.status.stayInformedDesc")}</p>

                            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto relative z-10">
                                <input
                                    type="email"
                                    placeholder={t("public.status.emailPlaceholder")}
                                    className="flex-1 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                />
                                <button className="px-8 py-4 rounded-2xl bg-indigo-600 text-[#0B0B0C] text-sm font-bold hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 group">
                                    {t("public.status.subscribe")} <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </motion.section>
                </main>
            </div>

            <ScrollProgress />
            <Footer />
        </div>
    );
}

export default function StatusPage() {
    return (
        <LanguageProvider>
            <StatusContent />
        </LanguageProvider>
    );
}
