import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { createKnowledgeBlocksBatch } from "@/app/actions/dashboard";
import { KnowledgeTemplates } from "@/components/dashboard/knowledge/KnowledgeTemplates";
import { BentoCard } from "./BentoCard";

interface TemplatesTabProps {
    blocksCount: number;
    maxBlocks: number;
    onSuccess: () => void;
}

export function TemplatesTab({ blocksCount, maxBlocks, onSuccess }: TemplatesTabProps) {
    const { t } = useLanguage();

    return (
        <BentoCard>
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
                    <Sparkles className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{t("knowledge.tabTemplates")}</h3>
                    <p className="text-sm text-zinc-500">{t("knowledge.templates.startMessage")}</p>
                </div>
            </div>
            <KnowledgeTemplates
                currentBlockCount={blocksCount}
                maxBlocks={maxBlocks}
                onTemplateApply={async (templateBlocks) => {
                    const result = await createKnowledgeBlocksBatch(templateBlocks);
                    if (result.success) {
                        toast.success(t("knowledge.blocksAddedSuccess"));
                        onSuccess();
                    } else {
                        toast.error(result.error);
                    }
                }}
            />
        </BentoCard>
    );
}

