import { FileText } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { createKnowledgeBlocksBatch } from "@/app/actions/dashboard";
import { FileUploadZone } from "@/components/dashboard/knowledge/FileUploadZone";
import { BentoCard } from "./BentoCard";

interface FilesTabProps {
    blocksCount: number;
    maxBlocks: number;
    onSuccess: () => void;
}

export function FilesTab({ blocksCount, maxBlocks, onSuccess }: FilesTabProps) {
    const { t } = useLanguage();

    return (
        <BentoCard className="h-full border-amber-200 bg-amber-50/30 dark:border-amber-900/30 dark:bg-amber-900/10">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400">
                    <FileText className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{t("knowledge.fileUpload.title")}</h3>
                    <p className="text-sm text-zinc-500">{t("knowledge.fileUpload.desc")}</p>
                </div>
            </div>
            <FileUploadZone
                currentBlockCount={blocksCount}
                maxBlocks={maxBlocks}
                onBlocksGenerated={async (newBlocks) => {
                    const result = await createKnowledgeBlocksBatch(newBlocks);
                    if (result.success) {
                        toast.success(t("knowledge.fileUpload.success").replace("{count}", (result.created || 0).toString()));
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

