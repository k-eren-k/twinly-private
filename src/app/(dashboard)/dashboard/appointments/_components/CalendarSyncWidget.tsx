import { CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function CalendarSyncWidget() {
    const { t } = useLanguage();

    return (
        <BentoCard delay={0.5} className="bg-gradient-to-br from-[#1e1e2e] to-[#2d2d44] dark:from-black dark:to-zinc-900 border-none text-white overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/30 rounded-full blur-[60px] -mr-10 -mt-10 group-hover:bg-indigo-500/40 transition-colors" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/30 rounded-full blur-[50px] -ml-10 -mb-10 group-hover:bg-purple-500/40 transition-colors" />

            <div className="relative z-10">
                {/* Coming Soon Overlay */}
                <div className="absolute inset-0 -m-6 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-3xl p-6 text-center animate-in fade-in duration-300">
                    <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-widest mb-2 ring-1 ring-violet-500/30">
                        {t("integrations.comingSoonTitle")}
                    </span>
                    <p className="text-white text-xs font-bold leading-tight">
                        {t("integrations.comingSoonDesc")}
                    </p>
                </div>

                <div className="mb-6 inline-flex items-center justify-center rounded-2xl bg-white/10 p-4 backdrop-blur-md ring-1 ring-white/20 shadow-lg blur-[1px] opacity-40">
                    <CalendarDays className="h-8 w-8 text-indigo-200" />
                </div>
                <h3 className="text-xl font-bold mb-2 blur-[1px] opacity-40">{t("appointments.syncCalendarTitle")}</h3>
                <p className="text-zinc-300 mb-8 leading-relaxed font-medium blur-[1px] opacity-40">
                    {t("appointments.syncCalendarDesc")}
                </p>
                <div className="block w-full blur-[1px] opacity-40 pointer-events-none">
                    <Button className="w-full h-12 bg-white text-zinc-950 hover:bg-zinc-100 font-bold rounded-xl border-0 shadow-lg">
                        {t("appointments.connectNow")} <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                </div>
            </div>
        </BentoCard>
    );
}

