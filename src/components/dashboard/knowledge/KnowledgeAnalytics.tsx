"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    BarChart3,
    MessageSquare,
    TrendingUp,
    Users,
    Loader2,
    Clock,
    ThumbsUp,
    ThumbsDown,
    Mic,
    Globe,
    Brain,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { toast } from "sonner";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
} from "recharts";

interface AnalyticsData {
    totalQuestions: number;
    questionsToday: number;
    questionsThisWeek: number;
    averageResponseTime: number;
    topQuestions: { question: string; count: number }[];
    questionsBySource: { source: string; count: number }[];
    questionsByDay: { day: string; count: number }[];
    satisfactionRate: number;
    recentQuestions: { question: string; createdAt: string; source: string }[];
}

interface KnowledgeAnalyticsProps {
    username: string;
}

export function KnowledgeAnalytics({ username }: KnowledgeAnalyticsProps) {
    const { t, language } = useLanguage();
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, [username]);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/knowledge/analytics?username=${username}`);
            if (response.ok) {
                const data = await response.json();
                setAnalytics(data);
            }
        } catch (error) {
            console.error("Analytics fetch error:", error);
            toast.error(t("knowledge.analytics.fetchError"));
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="text-center py-12 text-zinc-500">
                {t("knowledge.analytics.noData")}
            </div>
        );
    }

    const statCards = [
        {
            title: t("knowledge.analytics.totalQuestions"),
            value: analytics.totalQuestions,
            icon: <MessageSquare className="w-5 h-5" />,
            color: "from-blue-500 to-cyan-500",
        },
        {
            title: t("knowledge.analytics.today"),
            value: analytics.questionsToday,
            icon: <Clock className="w-5 h-5" />,
            color: "from-green-500 to-emerald-500",
        },
        {
            title: t("knowledge.analytics.thisWeek"),
            value: analytics.questionsThisWeek,
            icon: <TrendingUp className="w-5 h-5" />,
            color: "from-purple-500 to-pink-500",
        },
        {
            title: t("knowledge.analytics.satisfaction"),
            value: `${analytics.satisfactionRate}%`,
            icon: <ThumbsUp className="w-5 h-5" />,
            color: "from-amber-500 to-orange-500",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {statCards.map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm"
                    >
                        <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center text-white bg-gradient-to-br mb-3",
                            stat.color
                        )}>
                            {stat.icon}
                        </div>
                        <p className="text-2xl font-black text-zinc-900 dark:text-white">
                            {stat.value}
                        </p>
                        <p className="text-xs text-zinc-500 font-medium">{stat.title}</p>
                    </motion.div>
                ))}
            </div>

            {/* Trend Chart */}
            {analytics.questionsByDay && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm"
                >
                    <h3 className="font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-500" /> {t("knowledge.analytics.trend") || "Soru Trendi"}
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={analytics.questionsByDay}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                <XAxis
                                    dataKey="day"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#71717a', fontSize: 10 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#71717a', fontSize: 10 }}
                                />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(24, 24, 27, 0.9)',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff',
                                        fontSize: '12px'
                                    }}
                                    itemStyle={{ color: '#10b981' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            )}

            {/* Sources */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Question Sources */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                >
                    <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                        <Brain className="w-4 h-4" /> {t("knowledge.analytics.sources")}
                    </h3>
                    <div className="space-y-3">
                        {analytics.questionsBySource.map((source) => (
                            <div key={source.source} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    {source.source === "voice" ? (
                                        <Mic className="w-4 h-4 text-purple-500" />
                                    ) : (
                                        <MessageSquare className="w-4 h-4 text-emerald-500" />
                                    )}
                                    <span className="text-sm capitalize">{source.source === "web" ? "Sohbet" : source.source}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                                            style={{ width: `${analytics.totalQuestions > 0 ? (source.count / analytics.totalQuestions) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-zinc-500 w-8">{source.count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Popular Questions */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                >
                    <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" /> {t("knowledge.analytics.popularQuestions")}
                    </h3>
                    <div className="space-y-2">
                        {analytics.topQuestions.slice(0, 5).map((q, i) => (
                            <div key={i} className="flex items-start justify-between gap-2 py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-1 flex-1">
                                    {q.question}
                                </p>
                                <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                                    {q.count}x
                                </span>
                            </div>
                        ))}
                        {analytics.topQuestions.length === 0 && (
                            <p className="text-sm text-zinc-500">{t("knowledge.analytics.noQuestions")}</p>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Recent Questions */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
            >
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> {t("knowledge.analytics.recentQuestions")}
                </h3>
                <div className="space-y-3">
                    {analytics.recentQuestions.slice(0, 8).map((q, i) => (
                        <div key={i} className="flex items-center gap-3 py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center",
                                q.source === "voice" ? "bg-purple-100 dark:bg-purple-900/30" : "bg-emerald-100 dark:bg-emerald-900/30"
                            )}>
                                {q.source === "voice" ? (
                                    <Mic className="w-4 h-4 text-purple-600" />
                                ) : (
                                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-zinc-900 dark:text-white truncate">{q.question}</p>
                                <p className="text-xs text-zinc-500">
                                    {new Date(q.createdAt).toLocaleString(language === "tr" ? "tr-TR" : "en-US", {
                                        day: "numeric",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>
                        </div>
                    ))}
                    {analytics.recentQuestions.length === 0 && (
                        <p className="text-sm text-zinc-500 text-center py-4">{t("knowledge.analytics.noQuestions")}</p>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

