import { motion } from "framer-motion";
import { Plus, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface KnowledgeHeaderProps {
    activeTab: string;
    blocksCount: number;
    maxBlocks: number;
    onOpenNew: () => void;
}

export function KnowledgeHeader({ activeTab, blocksCount, maxBlocks, onOpenNew }: KnowledgeHeaderProps) {
    const { t } = useLanguage();

    return (
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
                <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-4xl font-black tracking-tight">
                    {t("knowledge.title")}
                </motion.h1>
                <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="mt-2 text-lg text-zinc-500 dark:text-zinc-400">
                    {t("knowledge.subtitle")}
                </motion.p>
            </div>
            {/* Show Add Button only on 'nodes' tab */}
            {activeTab === 'nodes' && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                    <Button
                        onClick={onOpenNew}
                        disabled={blocksCount >= maxBlocks}
                        className="rounded-full bg-zinc-900 px-6 font-bold text-white shadow-lg hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                    >
                        {blocksCount >= maxBlocks ? <Lock className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                        {t("knowledge.addMemory")}
                    </Button>
                </motion.div>
            )}
        </div>
    );
}

