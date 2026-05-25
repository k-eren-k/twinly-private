import { Ticket, Activity, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";

interface SupportStatsProps {
    tickets: any[];
}

const StatCard = ({ title, value, icon: Icon, colorClass, gradient, delay }: any) => {
    // Extract color for badge text if possible, simplified logic
    let badgeTextColor = "text-zinc-600";
    if (colorClass.includes("text-emerald")) badgeTextColor = "text-emerald-600";
    else if (colorClass.includes("text-blue")) badgeTextColor = "text-blue-600";

    return (
        <BentoCard delay={delay} className="group relative overflow-hidden">
            <div className={cn("absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl transition-all group-hover:scale-150 group-hover:opacity-30", gradient)} />

            <div className="flex items-start justify-between">
                <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-50 dark:bg-zinc-800 transition-colors group-hover:text-white", colorClass)}>
                    <Icon className="h-6 w-6" />
                </div>

                <div className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm backdrop-blur-md transition-colors",
                    "bg-white/80 dark:bg-black/40 border border-zinc-100 dark:border-zinc-700",
                    badgeTextColor,
                    "dark:text-white"
                )}>
                    <Activity className="h-3 w-3 animate-pulse" />
                    <span>Live</span>
                </div>
            </div>

            <div className="mt-6">
                <h3 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">{value}</h3>
                <p className="font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
            </div>
        </BentoCard>
    );
};

export function SupportStats({ tickets }: SupportStatsProps) {
    const { t } = useLanguage();

    return (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
                title={t("public.support.totalTickets") || "Total Tickets"}
                value={tickets.length}
                icon={Ticket}
                colorClass="bg-zinc-100 text-zinc-600 group-hover:bg-zinc-900"
                gradient="bg-zinc-500"
                delay={0.1}
            />
            <StatCard
                title={t("public.support.activeCases") || "Active Cases"}
                value={tickets.filter(t => t.status === "OPEN" || t.status === "PENDING").length}
                icon={Activity}
                colorClass="bg-emerald-100 text-emerald-600 group-hover:bg-emerald-500"
                gradient="bg-emerald-500"
                delay={0.2}
            />
            <StatCard
                title={t("public.support.resolved") || "Resolved"}
                value={tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length}
                icon={CheckCircle2}
                colorClass="bg-blue-100 text-blue-600 group-hover:bg-blue-500"
                gradient="bg-blue-500"
                delay={0.3}
            />
        </div>
    );
}

