"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Search, Plus, Edit2, Trash2, Eye, EyeOff, X, ThumbsUp } from "lucide-react";

interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
    isPublished: boolean;
    viewCount: number;
    helpfulCount: number;
    ticketId?: string;
    createdAt: string;
}

const categories = [
    { value: "getting-started", label: "Getting Started" },
    { value: "account", label: "Account" },
    { value: "billing", label: "Billing" },
    { value: "technical", label: "Technical" },
    { value: "general", label: "General" }
];

export default function AdminFAQPage() {
    const [items, setItems] = useState<FAQItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<FAQItem | null>(null);
    const [form, setForm] = useState({ question: "", answer: "", category: "general" });

    useEffect(() => { fetchFAQ(); }, []);

    const fetchFAQ = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/faq");
            const data = await res.json();
            setItems(data.faqItems || []);
        } catch { } finally { setLoading(false); }
    };

    const saveFAQ = async () => {
        try {
            if (editing) {
                await fetch("/api/faq", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing.id, ...form }) });
            } else {
                await fetch("/api/faq", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
            }
            setShowModal(false);
            setEditing(null);
            setForm({ question: "", answer: "", category: "general" });
            fetchFAQ();
        } catch { }
    };

    const deleteFAQ = async (id: string) => {
        if (!confirm("Delete this FAQ?")) return;
        await fetch(`/api/faq?id=${id}`, { method: "DELETE" });
        fetchFAQ();
    };

    const togglePublish = async (item: FAQItem) => {
        await fetch("/api/faq", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, isPublished: !item.isPublished }) });
        fetchFAQ();
    };

    const openEdit = (item: FAQItem) => {
        setEditing(item);
        setForm({ question: item.question, answer: item.answer, category: item.category });
        setShowModal(true);
    };

    const filtered = items.filter(i => !searchQuery || i.question.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />

            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">FAQ</h1>
                    <button
                        onClick={() => { setEditing(null); setForm({ question: "", answer: "", category: "general" }); setShowModal(true); }}
                        className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add FAQ
                    </button>
                </header>

                <div className="p-6">
                    {/* Stats */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        {[
                            { label: "Total", value: items.length },
                            { label: "Published", value: items.filter(i => i.isPublished).length },
                            { label: "Views", value: items.reduce((s, i) => s + i.viewCount, 0) },
                            { label: "Helpful", value: items.reduce((s, i) => s + i.helpfulCount, 0) }
                        ].map(s => (
                            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative max-w-xs mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Search FAQ..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                        />
                    </div>

                    {/* FAQ List */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">No FAQ items</div>
                        ) : (
                            <div className="divide-y divide-zinc-800">
                                {filtered.map(item => (
                                    <div key={item.id} className="p-4 hover:bg-zinc-800/50 transition-colors">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`text-xs px-2 py-0.5 rounded ${item.isPublished ? "bg-green-500/10 text-green-400" : "bg-zinc-800 text-zinc-500"}`}>
                                                        {item.isPublished ? "Published" : "Draft"}
                                                    </span>
                                                    <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 capitalize">{item.category}</span>
                                                </div>
                                                <p className="text-sm text-white mb-1">{item.question}</p>
                                                <p className="text-xs text-zinc-500 line-clamp-2">{item.answer}</p>
                                                <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
                                                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{item.viewCount}</span>
                                                    <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{item.helpfulCount}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => togglePublish(item)} className={`p-1.5 transition-colors ${item.isPublished ? "text-green-400" : "text-zinc-400 hover:text-green-400"}`}>
                                                    {item.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                                <button onClick={() => openEdit(item)} className="p-1.5 text-zinc-400 hover:text-white"><Edit2 className="w-4 h-4" /></button>
                                                <button onClick={() => deleteFAQ(item.id)} className="p-1.5 text-zinc-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-lg">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">{editing ? "Edit FAQ" : "New FAQ"}</h2>
                            <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Category</label>
                                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white">
                                    {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Question</label>
                                <input type="text" value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" placeholder="How do I...?" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Answer</label>
                                <textarea value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} rows={4} className="w-full px-3 py-2 bg-black border border-zinc-800 rounded-md text-sm text-white resize-none" placeholder="To do this..." />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={saveFAQ} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

