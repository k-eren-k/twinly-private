import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

export function ProfileHeader() {
    const { t } = useLanguage();

    return (
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
                <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-4xl font-black tracking-tight">
                    {t("profile.title")}
                </motion.h1>
                <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="mt-2 text-lg text-zinc-500 dark:text-zinc-400">
                    {t("profile.subtitle")}
                </motion.p>
            </div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                <Button variant="outline" type="button" className="rounded-full border-zinc-200 bg-white px-6 shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                    {t("profile.viewPublicPage")}
                </Button>
            </motion.div>
        </div>
    );
}

