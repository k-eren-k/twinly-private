import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function ApiConfigWidget() {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-900/10"
        >
            <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500" />
                <div>
                    <h4 className="text-sm font-bold text-amber-800 dark:text-amber-200">{t("integrations.apiConfig")}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                        {t("integrations.apiConfigDesc")}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}

