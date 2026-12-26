"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, Github, Loader2, Sparkles, Check, X, Plus, Globe, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface GeneratedBlock {
    title: string;
    content: string;
    category: string;
    priority: number;
    selected: boolean;
}

interface URLImportZoneProps {
    onBlocksGenerated: (blocks: Omit<GeneratedBlock, "selected">[]) => Promise<boolean>;
    maxBlocks?: number;
    currentBlockCount: number;
}

import { useLanguage } from "@/components/LanguageProvider";

export function URLImportZone({ onBlocksGenerated, maxBlocks = 50, currentBlockCount }: URLImportZoneProps) {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<"url" | "github">("url");
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [generatedBlocks, setGeneratedBlocks] = useState<GeneratedBlock[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [showPreview, setShowPreview] = useState(true);
    const [importedSource, setImportedSource] = useState<string | null>(null);

    const handleImport = async () => {
        if (!inputValue.trim()) {
            toast.error(t("knowledge.urlImport.enterUrl"));
            return;
        }

        setIsLoading(true);
        setGeneratedBlocks([]);

        try {
            const endpoint = activeTab === "github"
                ? "/api/knowledge/import-github"
                : "/api/knowledge/import-url";

            const body = activeTab === "github"
                ? { repoUrl: inputValue }
                : { url: inputValue };

            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || t("knowledge.urlImport.importFailed"));
            }

            const data = await response.json();

            if (data.blocks && data.blocks.length > 0) {
                const blocksWithSelection = data.blocks.map((block: any) => ({
                    ...block,
                    selected: true,
                }));
                setGeneratedBlocks(blocksWithSelection);
                setImportedSource(activeTab === "github" ? data.repoName : data.pageTitle);
                toast.success(t("knowledge.urlImport.blocksCreated").replace("{count}", data.blocks.length.toString()));
            } else {
                toast.info(t("knowledge.urlImport.noBlocksCreated"));
            }
        } catch (error: any) {
            console.error("Import error:", error);
            toast.error(error.message || t("knowledge.urlImport.importError"));
        } finally {
            setIsLoading(false);
        }
    };

    const toggleBlockSelection = (index: number) => {
        setGeneratedBlocks(prev =>
            prev.map((block, i) =>
                i === index ? { ...block, selected: !block.selected } : block
            )
        );
    };

    const selectAll = () => {
        setGeneratedBlocks(prev => prev.map(block => ({ ...block, selected: true })));
    };

    const deselectAll = () => {
        setGeneratedBlocks(prev => prev.map(block => ({ ...block, selected: false })));
    };

    const addSelectedBlocks = async () => {
        const selected = generatedBlocks.filter(b => b.selected);

        if (currentBlockCount + selected.length > maxBlocks) {
            toast.error(t("knowledge.urlImport.limitExceeded").replace("{count}", (maxBlocks - currentBlockCount).toString()));
            return;
        }

        setIsSaving(true);
        const saved = await onBlocksGenerated(selected.map(({ selected, ...block }) => block)).catch(() => {
            toast.error(t("knowledge.error"));
            return false;
        });
        setIsSaving(false);
        if (!saved) return; // bloklar ekranda kalır, tekrar denenebilir
        setGeneratedBlocks([]);
        setImportedSource(null);
        setInputValue("");
    };

    const clearResults = () => {
        setGeneratedBlocks([]);
        setImportedSource(null);
    };

    const selectedCount = generatedBlocks.filter(b => b.selected).length;

    return (
        <div className="space-y-4">
            {/* Tab Selector */}
            <div className="flex gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-full w-fit">
                <button
                    onClick={() => setActiveTab("url")}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                        activeTab === "url"
                            ? "bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white"
                            : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    )}
                >
                    <Globe className="w-4 h-4" />
                    {t("knowledge.urlImport.tabUrl")}
                </button>
                <button
                    onClick={() => setActiveTab("github")}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                        activeTab === "github"
                            ? "bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white"
                            : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    )}
                >
                    <Github className="w-4 h-4" />
                    {t("knowledge.urlImport.tabGithub")}
                </button>
            </div>

            {/* Input Section */}
            <div className="flex gap-2">
                <div className="relative flex-1">
                    {activeTab === "url" ? (
                        <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    ) : (
                        <Github className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    )}
                    <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={activeTab === "url"
                            ? t("knowledge.urlImport.placeholderUrl")
                            : t("knowledge.urlImport.placeholderGithub")
                        }
                        className="pl-11 h-12 rounded-xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                        onKeyDown={(e) => e.key === "Enter" && handleImport()}
                    />
                </div>
                <Button
                    onClick={handleImport}
                    disabled={isLoading || !inputValue.trim()}
                    className="h-12 px-6 rounded-xl bg-blue-500 text-white font-semibold hover:opacity-90"
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            {t("knowledge.urlImport.btnImport")}
                        </>
                    )}
                </Button>
            </div>

            {/* Help Text */}
            <p className="text-xs text-zinc-500">
                {activeTab === "url"
                    ? t("knowledge.urlImport.helpUrl")
                    : t("knowledge.urlImport.helpGithub")
                }
            </p>

            {/* Generated Blocks Preview */}
            <AnimatePresence>
                {generatedBlocks.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                                    {activeTab === "github" ? (
                                        <Github className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    ) : (
                                        <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    )}
                                </div>
                                <div>
                                    <p className="font-bold text-zinc-900 dark:text-white">
                                        {t("knowledge.urlImport.blocksGenerated").replace("{count}", generatedBlocks.length.toString())}
                                    </p>
                                    <p className="text-xs text-zinc-500 truncate max-w-[200px]">{importedSource}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="rounded-full"
                                >
                                    {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearResults}
                                    className="rounded-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Block List */}
                        {showPreview && (
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-medium text-zinc-500">
                                        {t("knowledge.urlImport.selected")
                                            .replace("{selected}", selectedCount.toString())
                                            .replace("{total}", generatedBlocks.length.toString())}
                                    </p>
                                    <div className="flex gap-2">
                                        <button onClick={selectAll} className="text-xs text-blue-600 hover:underline">
                                            {t("knowledge.urlImport.selectAll")}
                                        </button>
                                        <button onClick={deselectAll} className="text-xs text-zinc-500 hover:underline">
                                            {t("knowledge.urlImport.deselectAll")}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                    {generatedBlocks.map((block, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            onClick={() => toggleBlockSelection(index)}
                                            className={cn(
                                                "p-3 rounded-xl border cursor-pointer transition-all",
                                                block.selected
                                                    ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-900/10"
                                                    : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                                            )}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={cn(
                                                    "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                                                    block.selected
                                                        ? "border-blue-500 bg-blue-500"
                                                        : "border-zinc-300 dark:border-zinc-700"
                                                )}>
                                                    {block.selected && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold text-sm text-zinc-900 dark:text-white truncate">
                                                            {block.title}
                                                        </span>
                                                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex-shrink-0">
                                                            {block.category}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-zinc-500 line-clamp-2">
                                                        {block.content}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Add Button */}
                                <Button
                                    onClick={addSelectedBlocks}
                                    disabled={selectedCount === 0 || isSaving}
                                    className="w-full mt-4 rounded-xl bg-blue-500 text-white font-bold hover:opacity-90 disabled:opacity-50"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    {t("knowledge.urlImport.addBlocks").replace("{count}", selectedCount.toString())}
                                </Button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

