"use client";

import { useState, useEffect } from "react";
import { Brain } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

import { getKnowledgeBlocks, deleteKnowledgeBlock } from "@/app/actions/dashboard";
import { getUserSubscription } from "@/lib/subscription";
import { PLAN_LIMITS, type SubscriptionTier } from "@/lib/subscription-config";
import { useLanguage } from "@/components/LanguageProvider";

import { KnowledgeHeader } from "./_components/KnowledgeHeader";
import { KnowledgeSidebar } from "./_components/KnowledgeSidebar";
import { KnowledgeDialog } from "./_components/KnowledgeDialog";
import { NodesTab } from "./_components/NodesTab";
import { FilesTab } from "./_components/FilesTab";
import { WebTab } from "./_components/WebTab";
import { AnalyticsTab } from "./_components/AnalyticsTab";
import { PlaygroundTab } from "./_components/PlaygroundTab";
import { KnowledgeBlock } from "./_components/knowledge-schema";

export default function KnowledgePage() {
    const { t } = useLanguage();
    const [blocks, setBlocks] = useState<KnowledgeBlock[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingBlock, setEditingBlock] = useState<KnowledgeBlock | null>(null);
    const [tier, setTier] = useState<SubscriptionTier>("free");

    // Active Tab State
    const [activeTab, setActiveTab] = useState<'nodes' | 'files' | 'web' | 'analytics' | 'playground'>('nodes');

    const limits = PLAN_LIMITS[tier] ?? PLAN_LIMITS.free ?? { maxKnowledgeBlocks: 3 };

    useEffect(() => {
        fetchBlocks();
    }, []);

    async function fetchBlocks() {
        setIsLoading(true);
        const [data, sub] = await Promise.all([getKnowledgeBlocks(), getUserSubscription()]);
        setBlocks(data);
        if (sub) setTier(sub.tier);
        setIsLoading(false);
    }

    function openEditDialog(block: KnowledgeBlock) {
        setEditingBlock(block);
        setDialogOpen(true);
    }

    function openNewDialog() {
        setEditingBlock(null);
        setDialogOpen(true);
    }

    async function handleDelete(id: string) {
        if (!confirm(t("knowledge.deleteConfirm"))) return;
        const result = await deleteKnowledgeBlock(id);
        if (result.success) {
            toast.success(t("knowledge.deletedSuccess"));
            fetchBlocks();
        } else {
            toast.error(result.error);
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-zinc-50/50 dark:bg-background">
                <Brain className="w-16 h-16 text-zinc-300 dark:text-zinc-700 animate-pulse" />
                <p className="text-zinc-500 text-sm font-medium animate-pulse">{t("knowledge.scanning") || "Loading..."}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-24 text-zinc-900 dark:bg-background dark:text-zinc-100">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[-10%] right-[-20%] z-0 h-[600px] w-[600px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
            <div className="fixed bottom-[10%] left-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">

                {/* --- HEADER --- */}
                <KnowledgeHeader
                    activeTab={activeTab}
                    blocksCount={blocks.length}
                    maxBlocks={limits?.maxKnowledgeBlocks ?? 3}
                    onOpenNew={openNewDialog}
                />

                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">

                    {/* --- LEFT SIDEBAR: NAVIGATION --- */}
                    <KnowledgeSidebar
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    {/* --- RIGHT CONTENT: DYNAMIC --- */}
                    <div className="lg:col-span-9 space-y-6">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {activeTab === 'nodes' && (
                                    <NodesTab
                                        blocks={blocks}
                                        onEdit={openEditDialog}
                                        onDelete={handleDelete}
                                    />
                                )}

                                {activeTab === 'files' && (
                                    <FilesTab
                                        blocksCount={blocks.length}
                                        maxBlocks={limits?.maxKnowledgeBlocks ?? 3}
                                        onSuccess={() => {
                                            fetchBlocks();
                                            setActiveTab('nodes');
                                        }}
                                    />
                                )}

                                {activeTab === 'web' && (
                                    <WebTab
                                        blocksCount={blocks.length}
                                        maxBlocks={limits?.maxKnowledgeBlocks ?? 3}
                                        onSuccess={() => {
                                            fetchBlocks();
                                            setActiveTab('nodes');
                                        }}
                                    />
                                )}

                                {activeTab === 'analytics' && (
                                    <AnalyticsTab />
                                )}

                                {activeTab === 'playground' && (
                                    <PlaygroundTab blocks={blocks} />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* --- Dialog (Manual Add) --- */}
                <KnowledgeDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    editingBlock={editingBlock}
                    onSuccess={fetchBlocks}
                />

            </div>
        </div>
    );
}
