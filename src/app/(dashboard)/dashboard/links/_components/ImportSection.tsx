import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { type UseFieldArrayAppend } from "react-hook-form";
import { LinktreeImport } from "@/components/dashboard/links/LinktreeImport";
import { useLanguage } from "@/components/LanguageProvider";
import { LinksFormValues } from "./links-schema";

interface ImportSectionProps {
    append: UseFieldArrayAppend<LinksFormValues, "links">;
    currentCount: number;
    maxLinks: number;
}

export function ImportSection({ append, currentCount, maxLinks }: ImportSectionProps) {
    const { t } = useLanguage();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-10 p-1 rounded-[32px] bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-cyan-500/20"
        >
            <div className="bg-white dark:bg-[#0c0c0c] rounded-[30px] p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                    <div className="flex-1">
                        <h3 className="font-bold text-lg flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-emerald-500" />
                            {t("links.quickImport")}
                        </h3>
                        <p className="text-sm text-zinc-500">{t("links.quickImportDesc")}</p>
                    </div>
                    <div className="w-full sm:w-auto">
                        <LinktreeImport
                            onLinksImported={(newLinks) => {
                                let addedCount = 0;
                                for (const link of newLinks) {
                                    if (currentCount + addedCount < maxLinks) {
                                        append({ title: link.title, url: link.url });
                                        addedCount++;
                                    }
                                }
                                toast.success(t("links.linksAdded").replace("{count}", addedCount.toString()));
                            }}
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

