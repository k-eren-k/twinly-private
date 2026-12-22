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
        <div className="w-full">
            <AdminSidebar />

            <main className="w-full">

                <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">Translation Management</h1>
                        <p className="text-xs text-muted-foreground">Manage multi-language keys from JSON files</p>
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

                <div className="space-y-6">
                    {/* Controls */}
                    <div className="bg-zinc-900/40 border border-border rounded-xl p-4 flex flex-wrap items-center gap-4 ">
                        <div className="relative flex-1 min-w-[300px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input 
                                type="text"
                                placeholder="Search keys or values..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                className="w-full bg-zinc-950/50 border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500/40 transition-all"
                            />
                        </div>
                        
                        <button 
                            onClick={() => { setOnlyEmpty(!onlyEmpty); setCurrentPage(1); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all ${
                                onlyEmpty 
                                ? "bg-amber-500/10 border-amber-500/30 text-amber-400" 
                                : "bg-zinc-800/50 border-border text-zinc-400 hover:text-foreground"
                            }`}
                        >
                            <Filter className="w-4 h-4" />
                            {onlyEmpty ? "Showing Missing Only" : "Show Missing Only"}
                        </button>

                        <div className="text-xs text-muted-foreground ml-auto">
                            {allKeys.length} keys found
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-zinc-900/40 border border-border rounded-xl  overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="border-b border-border bg-zinc-950/30">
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
                                            <td colSpan={100} className="px-6 py-20 text-center text-muted-foreground">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Globe className="w-10 h-10 opacity-20" />
                                                    <p>No keys found matching your criteria</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedKeys.map((key) => (
                                            <tr key={key} className="hover:bg-zinc-800/10 transition-colors">
                                                <td className="px-6 py-4 font-mono text-[11px] text-zinc-400 break-all border-r border-border">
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
                                                                        ? "border-lime-500/50 text-lime-100" 
                                                                        : isEmpty
                                                                        ? "border-amber-500/20 placeholder-amber-500/30 text-amber-200/50 italic"
                                                                        : "border-border focus:border-zinc-500 text-zinc-300"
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
                                                            ? "bg-zinc-800 text-muted-foreground cursor-wait" 
                                                            : editingValues[key]
                                                            ? "bg-lime-500 text-[#0B0B0C] hover:bg-lime-600 shadow-lg"
                                                            : "text-muted-foreground hover:text-zinc-400 hover:bg-zinc-800/50"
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
                            <div className="px-6 py-4 bg-zinc-950/30 border-t border-border flex items-center justify-between">
                                <div className="text-xs text-muted-foreground">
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
                                                        ? "bg-lime-500 text-[#0B0B0C]" 
                                                        : "text-muted-foreground hover:text-[#0B0B0C] hover:bg-zinc-800"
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
