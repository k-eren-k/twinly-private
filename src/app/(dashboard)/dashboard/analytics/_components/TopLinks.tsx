import { MousePointerClick, Link2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function TopLinks({ data }: { data: any }) {
    const { t } = useLanguage();

    return (
        <BentoCard delay={0.45} className="h-[450px] flex flex-col">
            <div className="mb-6 flex items-center gap-3 shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400">
                    <MousePointerClick className="h-5 w-5" />
                </div>
                <div>
                    <h3 className="font-bold text-zinc-900 dark:text-white">{t("analytics.topLinks")}</h3>
                    <p className="text-xs text-zinc-500">{t("analytics.linkPerformance")}</p>
                </div>
            </div>
            <div className="space-y-5 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                {data.topLinks.map((link: any, i: number) => {
                    const max = Math.max(...data.topLinks.map((l: any) => l.clicks));
                    const percent = max > 0 ? (link.clicks / max) * 100 : 0;
                    return (
                        <div key={i} className="group">
                            <div className="mb-2 flex justify-between text-sm">
                                <div className="flex items-center gap-2 max-w-[70%]">
                                    <Link2 className="h-3 w-3 text-zinc-400 shrink-0" />
                                    <span className="font-bold text-zinc-700 dark:text-zinc-300 truncate">{link.name}</span>
                                </div>
                                <span className="text-zinc-500 font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md whitespace-nowrap">{link.clicks} clicks</span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                                <motion.div
                                    initial={{ width: 0 }}
                                    whileInView={{ width: `${percent}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 shadow-sm"
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </BentoCard>
    );
}

