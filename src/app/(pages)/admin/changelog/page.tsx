"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Calendar, Plus, Edit, Trash2, Eye, EyeOff, X, Sparkles, Wrench, Bug, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { getChangelogs, createChangelog, updateChangelog, deleteChangelog } from "@/app/actions/changelog";

interface ChangelogEntry {
    id: string;
    version: string;
    title: string;
    content: string;
    type: string;
    isPublished: boolean;
    publishedAt: Date | null;
}

const types = [
    { value: "feature", label: "Feature", icon: Sparkles, color: "text-green-400" },
    { value: "improvement", label: "Improvement", icon: Wrench, color: "text-blue-400" },
    { value: "bugfix", label: "Bug Fix", icon: Bug, color: "text-yellow-400" },
    { value: "breaking", label: "Breaking", icon: AlertTriangle, color: "text-red-400" }
];

export default function AdminChangelogPage() {
    const [entries, setEntries] = useState<ChangelogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<ChangelogEntry | null>(null);
    const [form, setForm] = useState({ version: "", title: "", content: "", type: "feature", isPublished: false });

    useEffect(() => { loadData(); }, []);

    async function loadData() {
        setLoading(true);
        try {
            const data = await getChangelogs(false);
            setEntries(data as ChangelogEntry[]);
        } catch { } finally { setLoading(false); }
    }

    const handleSubmit = async () => {
        try {
            if (editing) {
                await updateChangelog(editing.id, form);
                toast.success("Updated");
            } else {
                await createChangelog(form);
                toast.success("Created");
            }
            setShowModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    };

    const handleDelete = async (entry: ChangelogEntry) => {
        if (!confirm(`Delete v${entry.version}?`)) return;
        await deleteChangelog(entry.id);
        toast.success("Deleted");
        loadData();
    };

    const handleToggle = async (entry: ChangelogEntry) => {
        await updateChangelog(entry.id, { isPublished: !entry.isPublished });
        toast.success(entry.isPublished ? "Unpublished" : "Published");
        loadData();
    };

    const openEdit = (entry: ChangelogEntry) => {
        setEditing(entry);
        setForm({ version: entry.version, title: entry.title, content: entry.content, type: entry.type, isPublished: entry.isPublished });
        setShowModal(true);
    };

    const openNew = () => {
        setEditing(null);
        setForm({ version: "", title: "", content: "", type: "feature", isPublished: false });
        setShowModal(true);
    };

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />

            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Changelog</h1>
                    <button onClick={openNew} className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300">
                        <Plus className="w-3.5 h-3.5" />
                        New Entry
                    </button>
                </header>

                <div className="p-6">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {[
                            { label: "Total", value: entries.length },
                            { label: "Published", value: entries.filter(e => e.isPublished).length },
                            { label: "Drafts", value: entries.filter(e => !e.isPublished).length }
                        ].map(s => (
                            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Entries */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : entries.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">No entries yet</div>
                        ) : (
                            <div className="divide-y divide-zinc-800">
                                {entries.map(entry => {
                                    const typeConfig = types.find(t => t.value === entry.type) || types[0];
                                    const TypeIcon = typeConfig.icon;
                                    return (
                                        <div key={entry.id} className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <TypeIcon className={`w-4 h-4 ${typeConfig.color}`} />
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-400">v{entry.version}</span>
                                                        <span className="text-sm text-white">{entry.title}</span>
                                                        {!entry.isPublished && <span className="text-xs text-zinc-500">Draft</span>}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => handleToggle(entry)} className={`p-1.5 ${entry.isPublished ? "text-green-400" : "text-zinc-400 hover:text-green-400"}`}>
                                                    {entry.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                </button>
                                                <button onClick={() => openEdit(entry)} className="p-1.5 text-zinc-400 hover:text-white"><Edit className="w-4 h-4" /></button>
                                                <button onClick={() => handleDelete(entry)} className="p-1.5 text-zinc-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">{editing ? "Edit Entry" : "New Entry"}</h2>
                            <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-zinc-400 mb-1.5">Version</label>
                                    <input type="text" value={form.version} onChange={e => setForm({ ...form, version: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" placeholder="1.0.0" />
                                </div>
                                <div>
                                    <label className="block text-xs text-zinc-400 mb-1.5">Type</label>
                                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white">
                                        {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Title</label>
                                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Content</label>
                                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={6} className="w-full px-3 py-2 bg-black border border-zinc-800 rounded-md text-sm text-white resize-none" />
                            </div>
                            <div className="flex items-center gap-2">
                                <input type="checkbox" id="pub" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} className="w-4 h-4 rounded bg-black border-zinc-700" />
                                <label htmlFor="pub" className="text-xs text-zinc-400">Publish immediately</label>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={handleSubmit} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">{editing ? "Update" : "Create"}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

