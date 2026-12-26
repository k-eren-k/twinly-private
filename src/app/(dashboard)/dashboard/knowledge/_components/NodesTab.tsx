import { useState, useMemo } from "react";
import { Search, Filter, Layers } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { KnowledgeBlockCard } from "@/components/dashboard/knowledge/KnowledgeBlockCard";
import { KnowledgePagination } from "@/components/dashboard/knowledge/KnowledgePagination";
import { BentoCard } from "./BentoCard";
import { foldText } from "@/lib/text-fold";
import { KnowledgeBlock } from "./knowledge-schema";

interface NodesTabProps {
    blocks: KnowledgeBlock[];
    onEdit: (block: KnowledgeBlock) => void;
    onDelete: (id: string) => void;
}

export function NodesTab({ blocks, onEdit, onDelete }: NodesTabProps) {
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<string>("");
    const [requestedPage, setCurrentPage] = useState(1);
    const itemsPerPage = 9;

    const categories = useMemo(() => [...new Set(blocks.map((b) => b.category).filter(Boolean))], [blocks]);

    const filteredBlocks = useMemo(() => {
        const query = foldText(searchQuery.trim());
        return blocks.filter((block) => {
            const matchesSearch = foldText(block.title).includes(query) || foldText(block.content).includes(query);
            const matchesCategory = !categoryFilter || block.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [blocks, searchQuery, categoryFilter]);

    const totalPages = Math.ceil(filteredBlocks.length / itemsPerPage);
    // Son sayfadaki son blok silinirse bir önceki sayfa gösterilir.
    const currentPage = Math.min(requestedPage, Math.max(1, totalPages));
    const paginatedBlocks = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredBlocks.slice(start, start + itemsPerPage);
    }, [filteredBlocks, currentPage, itemsPerPage]);

    return (
        <div className="space-y-6">
            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                        placeholder={t("knowledge.searchPlaceholder")}
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="w-full h-12 pl-11 pr-4 rounded-[24px] bg-white dark:bg-zinc-900 border-none shadow-sm focus:ring-2 focus:ring-amber-500/20 text-sm transition-all"
                    />
                </div>
                {categories.length > 0 && (
                    <div className="relative w-full md:w-64">
                        <select
                            value={categoryFilter}
                            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                            className="w-full h-12 pl-4 pr-10 rounded-[24px] bg-white dark:bg-zinc-900 border-none shadow-sm focus:ring-2 focus:ring-amber-500/20 text-sm appearance-none cursor-pointer"
                        >
                            <option value="">{t("knowledge.allTopics")}</option>
                            {categories.map((cat) => (
                                <option key={cat!} value={cat!}>{cat}</option>
                            ))}
                        </select>
                        <Filter className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                    </div>
                )}
            </div>

            {/* Content Grid */}
            {filteredBlocks.length === 0 ? (
                <BentoCard className="flex flex-col items-center justify-center py-20 text-center border-dashed border-zinc-300 dark:border-zinc-700 bg-transparent">
                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                        <Layers className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="font-bold text-lg mb-1">{t(blocks.length === 0 ? "knowledge.noBlocks" : "knowledge.noResults")}</h3>
                    <p className="text-sm text-zinc-500">{t(blocks.length === 0 ? "knowledge.startTraining" : "knowledge.adjustSearch")}</p>
                </BentoCard>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {paginatedBlocks.map((block, index) => (
                            <KnowledgeBlockCard
                                key={block.id}
                                block={block}
                                index={index}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                    <KnowledgePagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}
        </div>
    );
}

