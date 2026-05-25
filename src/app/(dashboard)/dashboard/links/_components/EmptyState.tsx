import { motion } from "framer-motion";
import { MousePointerClick, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface EmptyStateProps {
    onAddFirst: () => void;
}

export function EmptyState({ onAddFirst }: EmptyStateProps) {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-24 flex flex-col items-center justify-center text-center bg-white/50 dark:bg-zinc-900/20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px] backdrop-blur-sm group hover:border-indigo-300/50 dark:hover:border-indigo-700/50 transition-colors"
        >
            <div className="w-24 h-24 bg-gradient-to-tr from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-[32px] shadow-inner flex items-center justify-center mb-6">
                <MousePointerClick className="w-10 h-10 text-indigo-400 dark:text-indigo-500" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{t("links.startBuilding")}</h3>
            <p className="text-zinc-500 max-w-sm mb-8 text-sm leading-relaxed">
                {t("links.startSubtitle")}
            </p>
            <Button
                type="button"
                onClick={onAddFirst}
                className="h-14 rounded-full px-10 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 hover:scale-105 transition-all shadow-xl shadow-zinc-500/20 font-bold"
            >
                <Plus className="w-5 h-5 mr-2" /> {t("links.addFirst")}
            </Button>
        </motion.div>
    );
}

