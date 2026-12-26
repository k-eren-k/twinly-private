import { Globe } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { createKnowledgeBlocksBatch } from "@/app/actions/dashboard";
import { URLImportZone } from "@/components/dashboard/knowledge/URLImportZone";
import { BentoCard } from "./BentoCard";

interface WebTabProps {
    blocksCount: number;
    maxBlocks: number;
    onSuccess: () => void;
}

export function WebTab({ blocksCount, maxBlocks, onSuccess }: WebTabProps) {
    const { t } = useLanguage();

    return (
        <BentoCard className="h-full border-blue-200 bg-blue-50/30 dark:border-blue-900/30 dark:bg-blue-900/10">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                    <Globe className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{t("knowledge.tabWeb")}</h3>
                    <p className="text-sm text-zinc-500">{t("knowledge.urlImport.helpUrl")}</p>
                </div>
            </div>
            <URLImportZone
                currentBlockCount={blocksCount}
                maxBlocks={maxBlocks}
                onBlocksGenerated={async (newBlocks) => {
                    const result = await createKnowledgeBlocksBatch(newBlocks);
                    if (result.success) {
                        toast.success(t("knowledge.urlImport.blocksCreated").replace("{count}", (result.created || 0).toString()));
                        onSuccess();
                    } else {
                        toast.error(result.error || t("knowledge.error"));
                    }
                    return result.success;
                }}
            />
        </BentoCard>
    );
}

