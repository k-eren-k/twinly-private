import { motion } from "framer-motion";
import { Plug } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface IntegrationsHeaderProps {
    connectedCount: number;
}

export function IntegrationsHeader({ connectedCount }: IntegrationsHeaderProps) {
    const { t } = useLanguage();

    return (
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-none dark:bg-white dark:text-black">
                        <Plug className="h-6 w-6" />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">{t("integrations.title")}</h1>
                </motion.div>
                <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-4 max-w-2xl text-lg text-zinc-500 dark:text-zinc-400"
                >
                    {t("integrations.subtitle")}
                </motion.p>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800"
            >
                <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-zinc-100 dark:border-zinc-900 dark:bg-zinc-800" />
                    ))}
                </div>
                <div className="ml-2 flex flex-col">
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">{connectedCount} {t("integrations.connected")}</span>
                    <span className="text-[10px] text-zinc-500">{t("integrations.serviceActive")}</span>
                </div>
                <div className="ml-2 h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </motion.div>
        </div>
    );
}

