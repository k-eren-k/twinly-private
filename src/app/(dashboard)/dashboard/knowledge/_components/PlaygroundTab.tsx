import { useState } from "react";
import { FlaskConical, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/LanguageProvider";
import { previewRetrieval, type RetrievalPreview } from "@/app/actions/rag-playground";
import { BentoCard } from "./BentoCard";

export function PlaygroundTab() {
    const { t } = useLanguage();
    const [query, setQuery] = useState("");
    const [result, setResult] = useState<RetrievalPreview | null>(null);
    const [isSearching, setIsSearching] = useState(false);

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        if (!query.trim() || isSearching) return;
        setIsSearching(true);
        try {
            setResult(await previewRetrieval(query));
        } catch {
            toast.error(t("knowledge.error"));
        } finally {
            setIsSearching(false);
        }
    }

    return (
        <BentoCard>
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-lime">
                    <FlaskConical className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{t("knowledge.playgroundTitle")}</h3>
                    <p className="text-sm text-zinc-500">{t("knowledge.playground.desc")}</p>
                </div>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2">
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    maxLength={1000}
                    placeholder={t("knowledge.playground.placeholder")}
                    className="h-12"
                />
                <Button type="submit" disabled={isSearching || !query.trim()} className="h-12 px-6">
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Search className="w-4 h-4 mr-2" />{t("knowledge.playground.run")}</>}
                </Button>
            </form>

            {result && (
                <div className="mt-6 space-y-3" aria-live="polite">
                    <p className="text-sm text-zinc-500">
                        {result.chunks.length === 0
                            ? t("knowledge.playground.none")
                            : result.chunks.length === result.totalChunks
                                ? t("knowledge.playground.all", { count: result.totalChunks })
                                : t("knowledge.playground.found", { count: result.chunks.length, total: result.totalChunks })}
                    </p>
                    {result.chunks.map((chunk, i) => (
                        <div key={chunk.key} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                            <p className="font-semibold text-sm text-zinc-900 dark:text-white mb-1">{i + 1}. {chunk.title}</p>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-4 whitespace-pre-line">{chunk.text}</p>
                        </div>
                    ))}
                </div>
            )}
        </BentoCard>
    );
}
