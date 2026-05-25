import { Brain, Calendar, Link as LinkIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";

interface StatsCardsProps {
    stats: {
        knowledgeCount: number;
        appointmentCount: number;
        linksCount: number;
    };
}

export function StatsCards({ stats }: StatsCardsProps) {
    const { t } = useLanguage();

    const kpiCards = [
        {
            label: t("dashboard.knowledge"),
            value: stats.knowledgeCount,
            sub: t("knowledge.active") + " " + t("dashboard.nodes"),
            icon: Brain,
            trend: "+12%",
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100/50 dark:bg-blue-900/20",
            delay: 0.1
        },
        {
            label: t("dashboard.bookingRequests"),
            value: stats.appointmentCount,
            sub: t("appointments.pending"),
            icon: Calendar,
            trend: stats.appointmentCount > 0 ? t("dashboard.actionNeeded") : t("dashboard.allClear"),
            color: stats.appointmentCount > 0 ? "text-orange-600 dark:text-orange-400" : "text-emerald-600 dark:text-emerald-400",
            bg: stats.appointmentCount > 0 ? "bg-orange-100/50 dark:bg-orange-900/20" : "bg-emerald-100/50 dark:bg-emerald-900/20",
            alert: stats.appointmentCount > 0,
            delay: 0.2
        },
        {
            label: t("dashboard.links"),
            value: stats.linksCount,
            sub: t("dashboard.activeLinks"),
            icon: LinkIcon,
            trend: t("dashboard.stable"),
            color: "text-violet-600 dark:text-violet-400",
            bg: "bg-violet-100/50 dark:bg-violet-900/20",
            delay: 0.3
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {kpiCards.map((card, i) => (
                <BentoCard key={i} delay={card.delay} className="flex flex-col justify-between group h-full min-h-[160px]">
                    <div className="flex justify-between items-start mb-4">
                        <div className={cn("p-4 rounded-[20px] transition-transform group-hover:scale-110", card.bg, card.color)}>
                            <card.icon className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <Badge variant="secondary" className={cn(
                            "rounded-full px-3 py-1 font-bold border",
                            card.alert ? "bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/50 animate-pulse" : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                        )}>
                            {card.trend}
                        </Badge>
                    </div>
                    <div>
                        <div className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white mb-1">
                            {card.value}
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-700 dark:text-zinc-300">{card.label}</span>
                            <span className="text-xs text-zinc-400 font-mono font-medium">{card.sub}</span>
                        </div>
                    </div>
                </BentoCard>
            ))}
        </div>
    );
}

