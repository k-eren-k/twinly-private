"use client";

import { useState, useRef, DragEvent, ChangeEvent, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Upload,
    FileText,
    Brain,
    Sparkles,
    Check,
    X,
    Plus,
    ChevronDown,
    ChevronUp,
    FileCode,
    Loader2,
    ScanLine,
    Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";

interface GeneratedBlock {
    title: string;
    content: string;
    category: string;
    priority: number;
    selected: boolean;
}

interface FileUploadZoneProps {
    onBlocksGenerated: (blocks: Omit<GeneratedBlock, "selected">[]) => void;
    maxBlocks?: number;
    currentBlockCount: number;
}

const ACCEPTED_EXTENSIONS = [".js", ".ts", ".tsx", ".py", ".md", ".txt", ".json", ".pdf"];

const LOADING_MESSAGES = [
    "knowledge.upload.reading",   // Dosya okunuyor...
    "knowledge.upload.analyzing", // Yapay zeka analiz ediyor...
    "knowledge.upload.extracting",// Bilgiler ayrıştırılıyor...
    "knowledge.upload.finalizing" // Sonuçlar hazırlanıyor...
];

export function FileUploadZone({ onBlocksGenerated, maxBlocks = 50, currentBlockCount }: FileUploadZoneProps) {
    const { t } = useLanguage();
    const [isDragOver, setIsDragOver] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analyzedFile, setAnalyzedFile] = useState<string | null>(null);
    const [generatedBlocks, setGeneratedBlocks] = useState<GeneratedBlock[]>([]);
    const [showPreview, setShowPreview] = useState(true);
    const [progress, setProgress] = useState(0);
    const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Yükleme mesajlarını döngüye sok
    useEffect(() => {
        if (!isAnalyzing) return;
        const interval = setInterval(() => {
            setLoadingMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
        }, 1500);
        return () => clearInterval(interval);
    }, [isAnalyzing]);

    const isValidFile = (file: File): boolean => {
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        return ACCEPTED_EXTENSIONS.includes(ext);
    };

    const analyzeFile = async (file: File) => {
        if (!isValidFile(file)) {
            toast.error(t("knowledge.fileUpload.unsupportedType").replace("{types}", ACCEPTED_EXTENSIONS.join(", ")));
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error(t("knowledge.fileUpload.sizeLimit"));
            return;
        }

        setIsAnalyzing(true);
        setAnalyzedFile(file.name);
        setProgress(10);
        setGeneratedBlocks([]); // Clear previous

        try {
            const formData = new FormData();
            formData.append("file", file);

            // Simüle edilmiş progress artışı
            const progressInterval = setInterval(() => {
                setProgress(prev => Math.min(prev + 10, 90));
            }, 500);

            const response = await fetch("/api/knowledge/analyze", {
                method: "POST",
                body: formData,
            });

            clearInterval(progressInterval);
            setProgress(100);

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || t("knowledge.fileUpload.analyzeError"));
            }

            const data = await response.json();

            // Biraz beklet ki %100 görünsün
            await new Promise(r => setTimeout(r, 600));

            if (data.blocks && data.blocks.length > 0) {
                const blocksWithSelection = data.blocks.map((block: any) => ({
                    ...block,
                    selected: true,
                }));
                setGeneratedBlocks(blocksWithSelection);
                toast.success(t("knowledge.fileUpload.blocksCreated").replace("{count}", data.blocks.length.toString()));
                setShowPreview(true);
            } else {
                toast.info(t("knowledge.fileUpload.noBlocks"));
            }
        } catch (error: any) {
            console.error("File analysis error:", error);
            toast.error(error.message || t("knowledge.fileUpload.generalError"));
        } finally {
            setIsAnalyzing(false);
            setProgress(0);
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            await analyzeFile(files[0]);
        }
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            await analyzeFile(files[0]);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleClick = () => fileInputRef.current?.click();

    const toggleBlockSelection = (index: number) => {
        setGeneratedBlocks(prev =>
            prev.map((block, i) => i === index ? { ...block, selected: !block.selected } : block)
        );
    };

    const selectAll = () => setGeneratedBlocks(prev => prev.map(block => ({ ...block, selected: true })));
    const deselectAll = () => setGeneratedBlocks(prev => prev.map(block => ({ ...block, selected: false })));

    const addSelectedBlocks = () => {
        const selected = generatedBlocks.filter(b => b.selected);
        if (currentBlockCount + selected.length > maxBlocks) {
            toast.error(t("knowledge.fileUpload.limitExceeded").replace("{count}", (maxBlocks - currentBlockCount).toString()));
            return;
        }
        onBlocksGenerated(selected.map(({ selected, ...block }) => block));
        setGeneratedBlocks([]);
        setAnalyzedFile(null);
        toast.success(t("knowledge.fileUpload.success").replace("{count}", selected.length.toString()));
    };

    const clearResults = () => {
        setGeneratedBlocks([]);
        setAnalyzedFile(null);
    };

    const selectedCount = generatedBlocks.filter(b => b.selected).length;

    return (
        <div className="space-y-6">
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept={ACCEPTED_EXTENSIONS.join(",")}
                className="hidden"
            />

            {/* Main Upload Area */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative group"
            >
                {/* Background Glow Effect */}
                <div className={cn(
                    "absolute -inset-0.5 rounded-[2rem] bg-gradient-to-r from-amber-500/20 to-orange-500/20 dark:from-amber-500/10 dark:to-orange-500/10 blur opacity-0 transition duration-500",
                    isDragOver && "opacity-100"
                )} />

                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={!isAnalyzing ? handleClick : undefined}
                    className={cn(
                        "relative flex flex-col items-center justify-center w-full min-h-[280px] rounded-[1.8rem] border-2 border-dashed transition-all duration-300 ease-out overflow-hidden bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm",
                        isDragOver
                            ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 scale-[0.99]"
                            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/50 dark:hover:bg-zinc-900",
                        isAnalyzing ? "cursor-default border-amber-500/30" : "cursor-pointer"
                    )}
                >
                    <AnimatePresence mode="wait">
                        {isAnalyzing ? (
                            <motion.div
                                key="analyzing"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex flex-col items-center text-center p-8 w-full max-w-md"
                            >
                                {/* Scanning Animation */}
                                <div className="relative w-24 h-24 mb-6">
                                    <div className="absolute inset-0 bg-amber-100 dark:bg-amber-900/30 rounded-3xl flex items-center justify-center">
                                        <FileText className="w-10 h-10 text-amber-600 dark:text-amber-400 opacity-50" />
                                    </div>
                                    <motion.div
                                        className="absolute inset-0 border-2 border-amber-500/50 rounded-3xl z-10 overflow-hidden"
                                    >
                                        <motion.div
                                            className="w-full h-1 bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.8)]"
                                            animate={{ top: ["0%", "100%", "0%"] }}
                                            transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
                                        />
                                    </motion.div>

                                    {/* Particles */}
                                    <Sparkles className="absolute -right-4 -top-4 w-6 h-6 text-amber-400 animate-pulse" />
                                    <Sparkles className="absolute -left-2 bottom-0 w-4 h-4 text-orange-400 animate-bounce delay-150" />
                                </div>

                                <div className="space-y-2 w-full">
                                    <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400">
                                        {t(LOADING_MESSAGES[loadingMessageIndex]) || "Analyzing..."}
                                    </h3>
                                    <p className="text-sm font-mono text-zinc-500 truncate max-w-[200px] mx-auto bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
                                        {analyzedFile}
                                    </p>
                                </div>

                                {/* Modern Progress Bar */}
                                <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full mt-6 overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        transition={{ duration: 0.5, ease: "circOut" }}
                                    />
                                </div>
                                <p className="text-xs text-zinc-400 mt-2 font-medium">{progress}%</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex flex-col items-center text-center p-6"
                            >
                                <div className={cn(
                                    "w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 transition-all duration-300 shadow-xl shadow-zinc-200/50 dark:shadow-black/20",
                                    isDragOver
                                        ? "bg-amber-500 text-white scale-110 rotate-3"
                                        : "bg-white dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 group-hover:scale-105 group-hover:-rotate-2 group-hover:text-amber-500 dark:group-hover:text-amber-400"
                                )}>
                                    {isDragOver ? <ScanLine className="w-10 h-10 animate-pulse" /> : <Upload className="w-10 h-10" />}
                                </div>

                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                                    {isDragOver ? t("knowledge.fileUpload.dropTitle") : t("knowledge.fileUpload.dragDropTitle")}
                                </h3>

                                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mb-6 leading-relaxed">
                                    {t("knowledge.fileUpload.instructions")}
                                </p>

                                <div className="flex flex-wrap justify-center gap-2">
                                    {ACCEPTED_EXTENSIONS.map(ext => (
                                        <span
                                            key={ext}
                                            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-medium text-zinc-500 dark:text-zinc-400 group-hover:border-amber-200 dark:group-hover:border-amber-900/30 transition-colors"
                                        >
                                            {ext}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Generated Results Area */}
            <AnimatePresence>
                {generatedBlocks.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-lg shadow-zinc-200/20 dark:shadow-none overflow-hidden">
                            {/* Header */}
                            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                                        <Brain className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-zinc-900 dark:text-white">
                                            {t("knowledge.fileUpload.analysisComplete")}
                                        </h4>
                                        <p className="text-xs text-zinc-500 flex items-center gap-2">
                                            <FileCode className="w-3 h-3" />
                                            {analyzedFile} • {generatedBlocks.length} blocks found
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setShowPreview(!showPreview)}
                                        className="rounded-full w-9 h-9 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                        {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={clearResults}
                                        className="rounded-full w-9 h-9 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Content */}
                            {showPreview && (
                                <div className="p-5">
                                    <div className="flex items-center justify-between mb-4 px-1">
                                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                                            {selectedCount} Selected
                                        </span>
                                        <div className="flex gap-4">
                                            <button onClick={selectAll} className="text-xs font-medium text-amber-600 dark:text-amber-500 hover:underline transition-all">
                                                {t("knowledge.fileUpload.selectAll")}
                                            </button>
                                            <button onClick={deselectAll} className="text-xs font-medium text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-all">
                                                {t("knowledge.fileUpload.deselectAll")}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                        {generatedBlocks.map((block, index) => (
                                            <motion.div
                                                key={index}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                onClick={() => toggleBlockSelection(index)}
                                                className={cn(
                                                    "group relative p-4 rounded-2xl border cursor-pointer transition-all duration-200 select-none",
                                                    block.selected
                                                        ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 shadow-[0_0_0_1px_rgba(245,158,11,0.3)] dark:shadow-[0_0_0_1px_rgba(245,158,11,0.1)]"
                                                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-md hover:-translate-y-0.5"
                                                )}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={cn(
                                                        "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 mt-0.5",
                                                        block.selected
                                                            ? "bg-amber-500 text-white scale-110"
                                                            : "bg-zinc-100 dark:bg-zinc-800 text-transparent border border-zinc-300 dark:border-zinc-700 group-hover:border-amber-400"
                                                    )}>
                                                        <Check className="w-3 h-3" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1.5">
                                                            <h5 className="font-semibold text-sm text-zinc-900 dark:text-white truncate">
                                                                {block.title}
                                                            </h5>
                                                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 uppercase tracking-wide">
                                                                {block.category}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                                                            {block.content}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                        <Button
                                            onClick={addSelectedBlocks}
                                            disabled={selectedCount === 0}
                                            className="w-full h-12 rounded-xl bg-gradient-to-r from-zinc-900 to-zinc-800 dark:from-white dark:to-zinc-200 text-white dark:text-black font-bold shadow-lg shadow-zinc-500/20 hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50 disabled:hover:scale-100"
                                        >
                                            <Plus className="w-4 h-4 mr-2" />
                                            {t("knowledge.fileUpload.addBlocks").replace("{count}", selectedCount.toString())}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
