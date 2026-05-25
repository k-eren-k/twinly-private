import Link from "next/link";
import { Settings2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { motion } from "framer-motion";

export function AppointmentsHeader() {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
            <div>
                <h1 className="text-5xl font-black tracking-tight text-zinc-900 dark:text-white">
                    {t("appointments.title")}
                </h1>
                <div className="mt-3 flex items-center gap-3">
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <span className="mr-2 relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        {t("appointments.systemActive")}
                    </span>
                    <p className="text-zinc-500 dark:text-zinc-400 text-lg">
                        {t("appointments.subtitle")}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <Link href="/dashboard/availability">
                    <Button variant="outline" className="h-12 rounded-full border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md hover:bg-zinc-100 dark:hover:bg-zinc-800 px-6 font-semibold shadow-sm transition-all hover:scale-105">
                        <Settings2 className="w-4 h-4 mr-2" />
                        {t("appointments.edit")}
                    </Button>
                </Link>
            </div>
        </motion.div>
    );
}

