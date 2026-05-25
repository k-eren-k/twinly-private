"use client";

import { BarChart3, PieChart, TrendingUp } from "lucide-react";

interface ChartBlockProps {
    title?: string;
    chartType: "bar" | "pie" | "line";
    data: { label: string; value: number; color?: string }[];
}

const defaultColors = [
    "#3B82F6", // blue
    "#10B981", // emerald
    "#F59E0B", // amber
    "#EF4444", // red
    "#8B5CF6", // violet
    "#EC4899", // pink
    "#06B6D4", // cyan
    "#F97316", // orange
];

export function ChartBlock({ title, chartType, data }: ChartBlockProps) {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    const total = data.reduce((a, b) => a + b.value, 0);

    // Assign colors if not provided
    const chartData = data.map((d, i) => ({
        ...d,
        color: d.color || defaultColors[i % defaultColors.length]
    }));

    const ChartIcon = chartType === "bar" ? BarChart3 : chartType === "pie" ? PieChart : TrendingUp;

    return (
        <div className="rounded-2xl bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                    <ChartIcon className="w-5 h-5 text-zinc-400" />
                    {title && <h4 className="font-semibold text-zinc-900 dark:text-white">{title}</h4>}
                </div>
                <span className="text-xs text-zinc-500 uppercase">{chartType} chart</span>
            </div>

            {/* Chart */}
            <div className="p-4">
                {chartType === "bar" && (
                    <div className="space-y-3">
                        {chartData.map((item, i) => (
                            <div key={i} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-600 dark:text-zinc-400">{item.label}</span>
                                    <span className="font-medium">{item.value}</span>
                                </div>
                                <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${(item.value / maxValue) * 100}%`,
                                            backgroundColor: item.color
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {chartType === "pie" && (
                    <div className="flex items-center gap-6">
                        {/* Pie Visual */}
                        <div className="relative w-32 h-32">
                            <svg viewBox="0 0 100 100" className="transform -rotate-90">
                                {(() => {
                                    let currentAngle = 0;
                                    return chartData.map((item, i) => {
                                        const percentage = (item.value / total) * 100;
                                        const angle = (percentage / 100) * 360;
                                        const startAngle = currentAngle;
                                        currentAngle += angle;

                                        // Calculate path
                                        const x1 = 50 + 45 * Math.cos((startAngle * Math.PI) / 180);
                                        const y1 = 50 + 45 * Math.sin((startAngle * Math.PI) / 180);
                                        const x2 = 50 + 45 * Math.cos(((startAngle + angle) * Math.PI) / 180);
                                        const y2 = 50 + 45 * Math.sin(((startAngle + angle) * Math.PI) / 180);
                                        const largeArc = angle > 180 ? 1 : 0;

                                        return (
                                            <path
                                                key={i}
                                                d={`M 50 50 L ${x1} ${y1} A 45 45 0 ${largeArc} 1 ${x2} ${y2} Z`}
                                                fill={item.color}
                                                className="hover:opacity-80 transition-opacity cursor-pointer"
                                            />
                                        );
                                    });
                                })()}
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-16 h-16 rounded-full bg-white dark:bg-[#121212]" />
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="grid gap-2">
                            {chartData.map((item, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-zinc-600 dark:text-zinc-400">{item.label}</span>
                                    <span className="font-medium">{((item.value / total) * 100).toFixed(0)}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {chartType === "line" && (
                    <div className="h-32 flex items-end gap-1">
                        {chartData.map((item, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                <div
                                    className="w-full rounded-t-lg transition-all hover:opacity-80"
                                    style={{
                                        height: `${(item.value / maxValue) * 100}%`,
                                        backgroundColor: item.color,
                                        minHeight: "4px"
                                    }}
                                />
                                <span className="text-[10px] text-zinc-500 truncate max-w-full">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

