import { TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, TooltipProps } from "recharts";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="rounded-2xl border border-zinc-200 bg-white/90 p-4 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
                <p className="mb-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">{label}</p>
                {payload.map((entry: any, index: any) => (
                    <div key={index} className="flex items-center gap-3 text-xs font-medium py-0.5">
                        <span className="h-2 w-2 rounded-full ring-2 ring-white dark:ring-zinc-950" style={{ backgroundColor: entry.color }} />
                        <span className="text-zinc-500 dark:text-zinc-400 capitalize min-w-[60px]">{entry.name}:</span>
                        <span className="text-zinc-900 dark:text-zinc-200 font-bold">{entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export function MainChart({ data }: { data: any }) {
    const { t } = useLanguage();

    return (
        <BentoCard className="col-span-1 min-h-[400px] lg:col-span-8 lg:row-span-2 hover:-translate-y-1" delay={0.3}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-zinc-400" />
                        {t("analytics.engagementTitle")}
                    </h3>
                    <p className="text-sm text-zinc-500 mt-1">{t("analytics.engagementSub")}</p>
                </div>
            </div>
            <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.viewsByDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorChats" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.4} className="dark:stroke-zinc-800" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12, fontWeight: 500 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12, fontWeight: 500 }} />
                        <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#a1a1aa', strokeWidth: 1, strokeDasharray: '4 4' }} />
                        <Area type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" activeDot={{ r: 6, strokeWidth: 0 }} />
                        <Area type="monotone" dataKey="chats" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorChats)" activeDot={{ r: 6, strokeWidth: 0 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </BentoCard>
    );
}

