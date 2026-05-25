"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface WeeklyChartProps {
    data: { day: string; blocks: number; views: number }[];
}

export function WeeklyChart({ data }: WeeklyChartProps) {
    const maxBlocks = Math.max(...data.map(d => d.blocks), 1);

    // Calculate trend
    const thisWeek = data.slice(-7).reduce((a, b) => a + b.blocks, 0);
    const lastWeek = data.slice(0, 7).reduce((a, b) => a + b.blocks, 0);
    const trend = lastWeek === 0 ? 0 : ((thisWeek - lastWeek) / lastWeek) * 100;

    const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
    const trendColor = trend > 0 ? "text-emerald-500" : trend < 0 ? "text-red-500" : "text-zinc-500";

    return (
        <div className="rounded-[28px] bg-zinc-900 dark:bg-white p-6 text-white dark:text-zinc-900">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-bold">Weekly Activity</h3>
                    <p className="text-sm text-zinc-400 dark:text-zinc-600">Blocks created this week</p>
                </div>
                <div className={`flex items-center gap-1 ${trendColor}`}>
                    <TrendIcon className="w-4 h-4" />
                    <span className="text-sm font-medium">
                        {trend > 0 ? "+" : ""}{trend.toFixed(0)}%
                    </span>
                </div>
            </div>

            {/* Chart Bars */}
            <div className="flex items-end gap-2 h-24">
                {data.map((day, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div
                            className="w-full bg-white/20 dark:bg-zinc-200 rounded-t-lg transition-all duration-300 hover:bg-white/40 dark:hover:bg-zinc-400 cursor-pointer"
                            style={{ height: `${(day.blocks / maxBlocks) * 100}%`, minHeight: "4px" }}
                            title={`${day.blocks} blocks`}
                        />
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                            {day.day}
                        </span>
                    </div>
                ))}
            </div>

            {/* Summary */}
            <div className="mt-4 pt-4 border-t border-white/10 dark:border-zinc-200 flex justify-between text-sm">
                <span className="text-zinc-400 dark:text-zinc-600">Total this week</span>
                <span className="font-bold">{thisWeek} blocks</span>
            </div>
        </div>
    );
}

