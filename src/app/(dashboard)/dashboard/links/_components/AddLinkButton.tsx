import { motion } from "framer-motion";
import { Plus, Lock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface AddLinkButtonProps {
    onAdd: () => void;
    isLimitReached: boolean;
}

export function AddLinkButton({ onAdd, isLimitReached }: AddLinkButtonProps) {
    const { t } = useLanguage();

    return (
        <motion.button
            layout
            type="button"
            onClick={() => isLimitReached
                ? toast.info(t("links.upgradeMessage"))
                : onAdd()
            }
            className={cn(
                "w-full py-6 rounded-[32px] border-2 border-dashed transition-all duration-300 flex items-center justify-center gap-3 font-bold group outline-none focus:ring-4 focus:ring-indigo-500/20",
                isLimitReached
                    ? "border-amber-300/50 dark:border-amber-800/50 bg-amber-50/30 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 cursor-not-allowed"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10"
            )}
        >
            <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm",
                isLimitReached ? "bg-amber-100 dark:bg-amber-900/30" : "bg-white dark:bg-zinc-800"
            )}>
                {isLimitReached ? <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" /> : <Plus className="w-5 h-5" />}
            </div>
            {isLimitReached ? (
                <span className="flex items-center gap-2">
                    {t("links.limitReached")}
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800 text-[10px] uppercase tracking-wider text-amber-800 dark:text-amber-300 font-black">Pro</span>
                </span>
            ) : t("links.addAnother")}
        </motion.button>
    );
}

