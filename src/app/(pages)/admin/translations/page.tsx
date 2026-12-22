"use client";

import { useState, useEffect, useMemo } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import {
  Search,
  Save,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  RefreshCcw,
  Languages
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface TranslationData {
    languages: string[];
    translations: Record<string, Record<string, string>>;
}

export default function TranslationsAdmin() {
    const [data, setData] = useState<TranslationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(25);
    const [savingKey, setSavingKey] = useState<string | null>(null);
    const [editingValues, setEditingValues] = useState<Record<string, Record<string, string>>>({});
    const [onlyEmpty, setOnlyEmpty] = useState(false);

    useEffect(() => {
        fetchTranslations();
    }, []);

    const fetchTranslations = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/translations");
            const d = await res.json();
            if (d.error) throw new Error(d.error);
            setData(d);
            setEditingValues({});
        } catch (error: any) {
            toast.error(error.message || "Failed to load translations");
        } finally {
            setLoading(false);
        }
    };

    const allKeys = useMemo(() => {
        if (!data) return [];
        let keys = Object.keys(data.translations);
        
        if (search) {
            const s = search.toLowerCase();
            keys = keys.filter(k => 
                k.toLowerCase().includes(s) || 
                Object.values(data.translations[k]).some(v => v?.toLowerCase().includes(s))
            );
        }

        if (onlyEmpty) {
            keys = keys.filter(k => 
                data.languages.some(lang => !data.translations[k][lang] && lang !== 'tr')
            );
        }

        return keys.sort();
    }, [data, search, onlyEmpty]);

    const totalPages = Math.ceil(allKeys.length / itemsPerPage);
    const paginatedKeys = allKeys.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleInputChange = (key: string, lang: string, value: string) => {
        setEditingValues(prev => ({
            ...prev,
            [key]: {
                ...(prev[key] || {}),
                [lang]: value
            }
        }));
    };

    const handleSave = async (key: string) => {
        const valuesToSave = {
            ...data?.translations[key],
            ...(editingValues[key] || {})
        };

        setSavingKey(key);
        try {
            const res = await fetch("/api/admin/translations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ key, values: valuesToSave })
            });

            if (res.ok) {
                toast.success(`'${key}' saved successfully`);
                // Update local data
                setData(prev => {
                    if (!prev) return null;
                    return {
                        ...prev,
                        translations: {
                            ...prev.translations,
                            [key]: valuesToSave
                        }
                    };
                });
                // Remove from editing state
                setEditingValues(prev => {
                    const next = { ...prev };
                    delete next[key];
                    return next;
                });
            } else {
                throw new Error("Failed to save");
            }
        } catch (error: any) {
            toast.error(error.message || "Save failed");
        } finally {
            setSavingKey(null);
        }
    };

    return (
        <div className="min-h-screen bg-background text-zinc-100 flex font-sans selection:bg-blue-500/30">
            <AdminSidebar />

            <main className="flex-1 min-h-screen flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />

                <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">Translation Management</h1>
                        <p className="text-xs text-zinc-500">Manage multi-language keys from JSON files</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={fetchTranslations}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all"
                            title="Refresh"
                        >
                            <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto w-full space-y-6 relative z-0">
                    {/* Controls */}
                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-4 flex flex-wrap items-center gap-4 backdrop-blur-sm">
                        <div className="relative flex-1 min-w-[300px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input 
                                type="text"
                                placeholder="Search keys or values..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                            />
                        </div>
                        
                        <button 
                            onClick={() => { setOnlyEmpty(!onlyEmpty); setCurrentPage(1); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all ${
                                onlyEmpty 
                                ? "bg-amber-500/10 border-amber-500/30 text-amber-400" 
                                : "bg-zinc-800/50 border-zinc-700/50 text-zinc-400 hover:text-zinc-200"
                            }`}
                        >
                            <Filter className="w-4 h-4" />
                            {onlyEmpty ? "Showing Missing Only" : "Show Missing Only"}
                        </button>

                        <div className="text-xs text-zinc-500 ml-auto">
                            {allKeys.length} keys found
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl backdrop-blur-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-800/50 bg-zinc-950/30">
                                        <th className="px-6 py-4 font-semibold text-zinc-400 w-1/4">Key</th>
                                        {data?.languages.map(lang => (
                                            <th key={lang} className="px-6 py-4 font-semibold text-zinc-400">
                                                <div className="flex items-center gap-2">
                                                    <span className="uppercase text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300">{lang}</span>
                                                    {lang === 'tr' ? 'Base (TR)' : lang.toUpperCase()}
                                                </div>
                                            </th>
                                        ))}
                                        <th className="px-6 py-4 font-semibold text-zinc-400 w-20 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/30">
                                    {loading ? (
                                        [1, 2, 3, 4, 5].map(i => (
                                            <tr key={i} className="animate-pulse">
                                                <td colSpan={100} className="px-6 py-6 h-20 bg-zinc-900/10"></td>
                                            </tr>
                                        ))
                                    ) : paginatedKeys.length === 0 ? (
                                        <tr>
                                            <td colSpan={100} className="px-6 py-20 text-center text-zinc-500">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Globe className="w-10 h-10 opacity-20" />
                                                    <p>No keys found matching your criteria</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedKeys.map((key) => (
                                            <tr key={key} className="hover:bg-zinc-800/10 transition-colors">
                                                <td className="px-6 py-4 font-mono text-[11px] text-zinc-400 break-all border-r border-zinc-800/30">
                                                    {key}
                                                </td>
                                                {data?.languages.map(lang => {
                                                    const originalValue = data.translations[key][lang] || "";
                                                    const editingValue = editingValues[key]?.[lang];
                                                    const value = editingValue !== undefined ? editingValue : originalValue;
                                                    const isChanged = editingValue !== undefined && editingValue !== originalValue;
                                                    const isEmpty = !value && lang !== 'tr';

                                                    return (
                                                        <td key={lang} className="px-6 py-4">
                                                            <div className="relative">
                                                                <textarea
                                                                    rows={1}
                                                                    value={value}
                                                                    onChange={(e) => handleInputChange(key, lang, e.target.value)}
                                                                    className={`w-full bg-transparent border-b outline-none text-sm py-1 transition-all resize-none overflow-hidden ${
                                                                        isChanged 
                                                                        ? "border-blue-500/50 text-blue-100" 
                                                                        : isEmpty
                                                                        ? "border-amber-500/20 placeholder-amber-500/30 text-amber-200/50 italic"
                                                                        : "border-zinc-800 focus:border-zinc-500 text-zinc-300"
                                                                    }`}
                                                                    placeholder={lang === 'tr' ? "" : "(Empty)"}
                                                                    onInput={(e) => {
                                                                        const target = e.target as HTMLTextAreaElement;
                                                                        target.style.height = "auto";
                                                                        target.style.height = target.scrollHeight + "px";
                                                                    }}
                                                                />
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                                <td className="px-6 py-4 text-center">
                                                    <button
                                                        onClick={() => handleSave(key)}
                                                        disabled={savingKey === key || !editingValues[key]}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            savingKey === key 
                                                            ? "bg-zinc-800 text-zinc-500 cursor-wait" 
                                                            : editingValues[key]
                                                            ? "bg-blue-500 text-white hover:bg-blue-600 shadow-lg shadow-blue-500/20"
                                                            : "text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800/50"
                                                        }`}
                                                    >
                                                        {savingKey === key ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="px-6 py-4 bg-zinc-950/30 border-t border-zinc-800/50 flex items-center justify-between">
                                <div className="text-xs text-zinc-500">
                                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, allKeys.length)} of {allKeys.length} keys
                                </div>
                                <div className="flex items-center gap-1">
                                    <button 
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        className="p-1.5 rounded hover:bg-zinc-800 disabled:opacity-20 transition-colors"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <div className="flex items-center gap-1 px-2">
                                        {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                            let pageNum = currentPage;
                                            if (currentPage < 3) pageNum = i + 1;
                                            else if (currentPage > totalPages - 2) pageNum = totalPages - 4 + i;
                                            else pageNum = currentPage - 2 + i;
                                            
                                            if (pageNum < 1 || pageNum > totalPages) return null;

                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setCurrentPage(pageNum)}
                                                    className={`w-7 h-7 rounded text-xs font-medium transition-all ${
                                                        currentPage === pageNum 
                                                        ? "bg-blue-500 text-white" 
                                                        : "text-zinc-500 hover:text-white hover:bg-zinc-800"
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button 
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        className="p-1.5 rounded hover:bg-zinc-800 disabled:opacity-20 transition-colors"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
