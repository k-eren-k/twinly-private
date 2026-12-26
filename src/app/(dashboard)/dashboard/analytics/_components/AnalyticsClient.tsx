"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { getAnalytics } from "@/app/actions/analytics";
import { useLanguage } from "@/components/LanguageProvider";
import { AnalyticsHeader } from "./AnalyticsHeader";
import { StatsGrid } from "./StatsGrid";
import { MainChart } from "./MainChart";
import { DevicesChart } from "./DevicesChart";
import { TopCountries } from "./TopCountries";
import { TopLinks } from "./TopLinks";
import { LiveActivity } from "./LiveActivity";

// --- Types ---
interface AnalyticsData {
    totalViews: number;
    totalChats: number;
    totalBookings: number;
    avgSessionTime: string;
    viewsChange: number;
    chatsChange: number;
    bookingsChange: number;
    viewsByDay: { day: string; views: number; chats: number }[];
    topLinks: { name: string; clicks: number }[];
    devices: { mobile: number; desktop: number; tablet: number };
    countries: { name: string; visitors: number; flag: string }[];
    recentVisitors: { time: string; location: string; device: string }[];
    isPremium: boolean;
}

export function AnalyticsClient() {
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');

    useEffect(() => {
        async function fetchAnalytics() {
            setIsLoading(true);
            const result = await getAnalytics(timeRange);
            setData(result);
            setIsLoading(false);
        }
        fetchAnalytics();

        const refreshInterval = setInterval(() => {
            getAnalytics(timeRange).then(setData);
        }, 30000);

        return () => clearInterval(refreshInterval);
    }, [timeRange]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
                <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse" />
                        <Loader2 className="h-12 w-12 animate-spin text-zinc-900 dark:text-white relative z-10" />
                    </div>
                    <p className="animate-pulse text-sm font-bold text-zinc-500 tracking-wide uppercase">{t("analytics.loading")}</p>
                </div>
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-24 text-zinc-900 dark:bg-background dark:text-zinc-100">
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed -top-[20%] -left-[10%] z-0 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[120px]" />
            <div className="fixed bottom-[10%] -right-[10%] z-0 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
                <AnalyticsHeader timeRange={timeRange} setTimeRange={setTimeRange} />
                <StatsGrid data={data} />
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:grid-rows-2">
                    <MainChart data={data} />
                    <DevicesChart data={data} />
                    <TopCountries data={data} />
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <TopLinks data={data} />
                    <LiveActivity data={data} />
                </div>
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: rgba(161, 161, 170, 0.2);
                    border-radius: 20px;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: rgba(255, 255, 255, 0.1);
                }
            `}</style>
        </div>
    );
}

