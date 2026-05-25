import Link from "next/link";
import { LifeBuoy, FileText, MessageCircleQuestion, ExternalLink } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function HelpSidebar() {
    const { t } = useLanguage();

    return (
        <div className="sticky top-8 space-y-4">
            <BentoCard className="bg-gradient-to-br from-violet-500/5 to-indigo-500/5 border-violet-100 dark:border-violet-900/30" delay={0.4}>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                    <LifeBuoy className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{t("public.support.helpCenter")}</h3>
                <p className="mt-2 text-sm text-zinc-500">{t("public.support.browseDocs")}</p>
                <Link href="/docs" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-zinc-900 shadow-sm transition-transform hover:scale-105 hover:text-violet-600 dark:bg-zinc-800 dark:text-white">
                    <FileText className="h-4 w-4" /> {t("public.support.viewDocs")}
                </Link>
            </BentoCard>

            <BentoCard className="bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border-blue-100 dark:border-blue-900/30" delay={0.5}>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                    <MessageCircleQuestion className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{t("public.support.community")}</h3>
                <p className="mt-2 text-sm text-zinc-500">{t("public.support.joinDiscord")}</p>
                <Link href="/community" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-transform hover:scale-105 hover:bg-blue-700">
                    <ExternalLink className="h-4 w-4" /> {t("public.support.joinCommunity")}
                </Link>
            </BentoCard>
        </div>
    );
}

