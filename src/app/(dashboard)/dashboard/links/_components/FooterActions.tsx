import { motion } from "framer-motion";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface FooterActionsProps {
    isLoading: boolean;
    count: number;
    maxLinks: number;
}

export function FooterActions({ isLoading, count, maxLinks }: FooterActionsProps) {
    const { t } = useLanguage();

    return (
        <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="pointer-events-auto bg-white/90 dark:bg-[#121212]/90 backdrop-blur-xl p-2 pl-6 pr-2 rounded-full shadow-2xl shadow-black/20 flex items-center gap-6 border border-zinc-200/50 dark:border-zinc-800/50"
            >
                <span className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 hidden sm:flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {count} / {maxLinks === Infinity ? "∞" : maxLinks} {t("links.used")}
                </span>
                <Button
                    type="submit"
                    size="lg"
                    disabled={isLoading}
                    className="h-12 rounded-full px-8 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 font-bold border-0 shadow-lg hover:scale-105 transition-transform"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t("links.saveChanges")}
                </Button>
            </motion.div>
        </div>
    );
}

