import { BarChart2, MessageCircle, Calendar, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

interface StatsGridProps {
    data: any;
}

const StatCard = ({ title, value, sub, icon: Icon, trend, colorClass, delay }: any) => (
    <BentoCard delay={delay} className="flex flex-col justify-between h-full min-h-[140px] hover:-translate-y-1">
        <div className="flex items-start justify-between mb-4">
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-[18px] shadow-sm transition-transform hover:scale-110", colorClass)}>
                <Icon className="h-6 w-6" />
            </div>
            {trend !== 0 && (
                <div className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold border",
                    trend > 0
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                        : "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20"
                )}>
                    {trend > 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <div>
            <h3 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">{value}</h3>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-1">{title}</p>
            {sub && <p className="mt-2 text-xs text-zinc-400 font-medium">{sub}</p>}
        </div>
    </BentoCard>
);

export function StatsGrid({ data }: StatsGridProps) {
    const { t } = useLanguage();

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title={t("analytics.totalViews")} value={data.totalViews.toLocaleString()} trend={data.viewsChange} icon={BarChart2} colorClass="text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-500/20" delay={0.1} />
            <StatCard title={t("analytics.totalChats")} value={data.totalChats.toLocaleString()} trend={data.chatsChange} icon={MessageCircle} colorClass="text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-500/20" delay={0.15} />
            <StatCard title={t("analytics.totalBookings")} value={data.totalBookings} trend={data.bookingsChange} icon={Calendar} colorClass="text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20" delay={0.2} />
            <StatCard title={t("analytics.avgSession")} value={data.avgSessionTime} trend={0} sub={t("analytics.avgSessionSub")} icon={Clock} colorClass="text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-500/20" delay={0.25} />
        </div>
    );
}

