import { motion } from "framer-motion";
import { Link as LinkIcon, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

export function LinksHeader() {
    const { t } = useLanguage();

    return (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                        <LinkIcon className="w-6 h-6" />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
                        {t("links.title")}
                    </h1>
                </div>
                <p className="text-lg text-zinc-500 dark:text-zinc-400 mt-2 max-w-lg leading-relaxed">
                    {t("links.subtitle")}
                </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                <Button variant="outline" className="h-12 rounded-full border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/20 backdrop-blur-md shadow-sm hover:bg-white dark:hover:bg-zinc-900 px-6 font-semibold transition-all hover:scale-105">
                    <Smartphone className="w-4 h-4 mr-2.5" />
                    {t("links.previewMobile")}
                </Button>
            </motion.div>
        </div>
    );
}

