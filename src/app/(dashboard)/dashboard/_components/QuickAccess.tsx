import Link from "next/link";
import { Zap, Calendar, Settings, Layout } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";

export function QuickAccess() {
    const { t } = useLanguage();

    const actions = [
        {
            title: t("knowledge.title"),
            desc: t("dashboard.trainModel"),
            icon: Zap,
            href: "/dashboard/knowledge",
            gradient: "from-amber-500 to-orange-500"
        },
        {
            title: t("nav.schedule"),
            desc: t("dashboard.manageBookings"),
            icon: Calendar,
            href: "/dashboard/appointments",
            gradient: "from-blue-500 to-cyan-500"
        },
        {
            title: "Widgets",
            desc: "Reorder and manage your widgets",
            icon: Layout,
            href: "/dashboard?modal=widgets",
            gradient: "from-fuchsia-500 to-pink-500"
        },
        {
            title: t("dashboard.settings"),
            desc: t("dashboard.configureSystem"),
            icon: Settings,
            href: "/dashboard/profile",
            gradient: "from-zinc-500 to-zinc-700"
        },
    ];

    return (
        <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4 px-1">{t("dashboard.quickAccess")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {actions.map((action, i) => {
                    const Icon = action.icon;
                    return (
                        <Link key={i} href={action.href} className="block h-full">
                            <BentoCard delay={0.4 + (i * 0.1)} className="h-full hover:-translate-y-1 hover:border-zinc-300 dark:hover:border-zinc-600 group cursor-pointer flex flex-col items-start justify-center p-8">
                                <div className={cn("w-14 h-14 rounded-[24px] flex items-center justify-center mb-5 bg-gradient-to-br text-white shadow-lg group-hover:scale-110 transition-transform", action.gradient)}>
                                    <Icon className="w-7 h-7" />
                                </div>
                                <h4 className="font-bold text-xl text-zinc-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {action.title}
                                </h4>
                                <p className="text-sm text-zinc-500 font-medium">{action.desc}</p>
                            </BentoCard>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

