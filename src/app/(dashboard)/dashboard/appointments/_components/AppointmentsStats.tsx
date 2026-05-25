import { Calendar, AlertCircle, Clock, History, TrendingUp, Users, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

interface AppointmentsStatsProps {
    total: number;
    pending: number;
    confirmed: number;
    archived: number;
}

const StatCard = ({ title, value, icon: Icon, colorClass, borderClass, delay }: any) => (
    <BentoCard delay={delay} className={cn("relative overflow-hidden group p-6 border-transparent", borderClass)}>
        <div className="flex flex-row items-center justify-between relative z-10">
            <div>
                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wider">{title}</p>
                <h3 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white group-hover:scale-105 transition-transform origin-left">{value}</h3>
            </div>
            <div className={cn("flex h-14 w-14 items-center justify-center rounded-[24px] shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:rotate-3", colorClass)}>
                <Icon className="h-7 w-7" />
            </div>
        </div>

        {/* Decorative background blur */}
        <div className={cn("absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500", colorClass.split(' ')[0].replace('bg-', 'bg-'))} />
    </BentoCard>
);

export function AppointmentsStats({ total, pending, confirmed, archived }: AppointmentsStatsProps) {
    const { t } = useLanguage();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
                title={t("appointments.total")}
                value={total}
                icon={Users}
                colorClass="bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"
                borderClass="hover:border-blue-200 dark:hover:border-blue-800"
                delay={0.1}
            />
            <StatCard
                title={t("appointments.pending")}
                value={pending}
                icon={AlertCircle}
                colorClass="bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
                borderClass="hover:border-amber-200 dark:hover:border-amber-800"
                delay={0.15}
            />
            <StatCard
                title={t("appointments.upcoming")}
                value={confirmed}
                icon={CheckCircle2}
                colorClass="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
                borderClass="hover:border-emerald-200 dark:hover:border-emerald-800"
                delay={0.2}
            />
            <StatCard
                title={t("appointments.archived")}
                value={archived}
                icon={History}
                colorClass="bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/20 dark:text-zinc-400"
                borderClass="hover:border-zinc-200 dark:hover:border-zinc-800"
                delay={0.25}
            />
        </div>
    );
}

