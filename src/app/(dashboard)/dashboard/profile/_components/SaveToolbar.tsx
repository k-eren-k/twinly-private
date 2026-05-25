import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface SaveToolbarProps {
    isLoading: boolean;
}

export function SaveToolbar({ isLoading }: SaveToolbarProps) {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed bottom-6 left-1/2 z-50 w-full max-w-xl -translate-x-1/2 px-4"
        >
            <div className="flex items-center justify-between gap-4 rounded-full border border-white/20 bg-black/80 p-2 pl-6 shadow-2xl backdrop-blur-xl dark:bg-white/90">
                <span className="flex items-center gap-2 text-sm font-medium text-white dark:text-black">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500"></span>
                    </span>
                    {t("profile.unsavedChanges")}
                </span>
                <Button
                    type="submit"
                    disabled={isLoading}
                    className="rounded-full bg-white px-6 font-bold text-black shadow-lg hover:bg-zinc-200 dark:bg-black dark:text-white dark:hover:bg-zinc-800"
                >
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("profile.saveChanges")}
                </Button>
            </div>
        </motion.div>
    );
}

