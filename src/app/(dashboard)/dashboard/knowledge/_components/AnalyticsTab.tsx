import { BarChart3 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { KnowledgeAnalytics } from "@/components/dashboard/knowledge/KnowledgeAnalytics";
import { BentoCard } from "./BentoCard";

export function AnalyticsTab() {
    const { t } = useLanguage();

    return (
        <BentoCard>
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                    <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{t("knowledge.tabAnalytics")}</h3>
                    <p className="text-sm text-zinc-500">Kullanıcı etkileşimleri ve soru dağılımı.</p>
                </div>
            </div>
            <KnowledgeAnalytics username="" />
        </BentoCard>
    );
}

