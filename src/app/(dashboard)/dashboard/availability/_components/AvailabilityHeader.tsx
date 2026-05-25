import { motion } from "framer-motion";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface AvailabilityHeaderProps {
    saving: boolean;
    onSave: () => void;
}

export function AvailabilityHeader({ saving, onSave }: AvailabilityHeaderProps) {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
            <div>
                <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
                    {t("availability.title")}
                </h1>
                <p className="mt-2 text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl">
                    {t("availability.subtitle")}
                </p>
            </div>

            <Button
                onClick={onSave}
                disabled={saving}
                className="rounded-full h-12 px-8 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold hover:scale-105 transition-transform shadow-xl shadow-zinc-900/20 dark:shadow-white/10"
            >
                {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                {t("availability.saveChanges")}
            </Button>
        </motion.div>
    );
}

