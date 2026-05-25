import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { Plus } from "lucide-react";

interface SupportHeaderProps {
    showForm: boolean;
    setShowForm: (show: boolean) => void;
}

export function SupportHeader({ showForm, setShowForm }: SupportHeaderProps) {
    const { t } = useLanguage();

    return (
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
                <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white lg:text-5xl"
                >
                    {t("public.support.title") || "Support Center"}
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-2 text-lg text-zinc-500 dark:text-zinc-400"
                >
                    {t("public.support.subtitle") || "How can we help you today?"}
                </motion.p>
            </div>

            {!showForm && (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowForm(true)}
                    className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-zinc-900 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                >
                    <Plus className="h-5 w-5" />
                    <span>{t("public.support.newTicket") || "New Ticket"}</span>
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-0 transition-opacity group-hover:opacity-10" />
                </motion.button>
            )}
        </div>
    );
}

