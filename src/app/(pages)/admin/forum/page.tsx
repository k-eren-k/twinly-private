"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { MessageSquare, Plus, Edit, Trash2, Lock, Unlock, X, FileText } from "lucide-react";
import { toast } from "sonner";
import { getForumCategories, createForumCategory, updateForumCategory, deleteForumCategory, getForumStats, getAdminForumTopics, deleteAdminForumTopic } from "@/app/actions/forum";

interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    color: string | null;
    isLocked: boolean;
    _count: { topics: number };
}

interface Topic {
    id: string;
    title: string;
    slug: string;
    createdAt: Date;
    author: { id: string; name: string | null; username: string | null; email: string | null; };
    category: { id: string; name: string; };
    _count: { replies: number };
}

const colors = ["bg-blue-500", "bg-green-500", "bg-yellow-500", "bg-red-500", "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-cyan-500"];

export default function AdminForumPage() {
    const [activeTab, setActiveTab] = useState<"categories" | "topics">("categories");
    const [categories, setCategories] = useState<Category[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [stats, setStats] = useState({ categories: 0, topics: 0, replies: 0 });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [form, setForm] = useState({ name: "", slug: "", description: "", color: "bg-blue-500" });

    useEffect(() => { loadData(); }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [cats, tops, statsData] = await Promise.all([getForumCategories(), getAdminForumTopics(), getForumStats()]);
            setCategories(cats as Category[]);
            setTopics(tops as Topic[]);
            setStats(statsData);
        } catch { } finally { setLoading(false); }
    }

    const handleSubmit = async () => {
        try {
            if (editing) {
                await updateForumCategory(editing.id, form);
                toast.success("Category updated");
            } else {
                await createForumCategory(form);
                toast.success("Category created");
            }
            setShowModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    };

    const handleDeleteCategory = async (cat: Category) => {
        if (!confirm(`Delete "${cat.name}"? All topics inside it will be deleted.`)) return;
        await deleteForumCategory(cat.id);
        toast.success("Category deleted");
        loadData();
    };

    const handleToggleLock = async (cat: Category) => {
        await updateForumCategory(cat.id, { isLocked: !cat.isLocked });
        toast.success(cat.isLocked ? "Unlocked" : "Locked");
        loadData();
    };

    const handleDeleteTopic = async (topic: Topic) => {
        if (!confirm(`Delete topic "${topic.title}"? This cannot be undone.`)) return;
        try {
            await deleteAdminForumTopic(topic.id);
            toast.success("Topic deleted");
            loadData();
        } catch {
            toast.error("Failed to delete topic");
        }
    };

    const openEdit = (cat: Category) => {
        setEditing(cat);
        setForm({ name: cat.name, slug: cat.slug, description: cat.description || "", color: cat.color || "bg-blue-500" });
        setShowModal(true);
    };

    const openNew = () => {
        setEditing(null);
        setForm({ name: "", slug: "", description: "", color: "bg-blue-500" });
        setShowModal(true);
    };

    const generateSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />

            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Forum Management</h1>
                    {activeTab === "categories" && (
                        <button onClick={openNew} className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300">
                            <Plus className="w-3.5 h-3.5" />
                            New Category
                        </button>
                    )}
                </header>

                <div className="p-6">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {[
                            { label: "Categories", value: stats.categories },
                            { label: "Topics", value: stats.topics },
                            { label: "Replies", value: stats.replies }
                        ].map(s => (
                            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-zinc-800 mb-6">
                        <button 
                            onClick={() => setActiveTab("categories")} 
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "categories" ? "border-white text-white" : "border-transparent text-zinc-400 hover:text-white"}`}
                        >
                            Categories
                        </button>
                        <button 
                            onClick={() => setActiveTab("topics")} 
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "topics" ? "border-white text-white" : "border-transparent text-zinc-400 hover:text-white"}`}
                        >
                            Topics
                        </button>
                    </div>

                    {/* Content */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : activeTab === "categories" ? (
                            categories.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 text-sm">No categories yet</div>
                            ) : (
                                <div className="divide-y divide-zinc-800">
                                    {categories.map(cat => (
                                        <div key={cat.id} className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded ${cat.color || "bg-blue-500"} flex items-center justify-center`}>
                                                    <MessageSquare className="w-4 h-4 text-white" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-white">{cat.name}</span>
                                                        {cat.isLocked && <Lock className="w-3 h-3 text-yellow-500" />}
                                                    </div>
                                                    <p className="text-xs text-zinc-500">/{cat.slug} · {cat._count.topics} topics</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => handleToggleLock(cat)} className={`p-1.5 ${cat.isLocked ? "text-yellow-500" : "text-zinc-400 hover:text-yellow-500"}`}>
                                                    {cat.isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                                </button>
                                                <button onClick={() => openEdit(cat)} className="p-1.5 text-zinc-400 hover:text-white"><Edit className="w-4 h-4" /></button>
                                                <button onClick={() => handleDeleteCategory(cat)} className="p-1.5 text-zinc-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : (
                            topics.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 text-sm">No topics found</div>
                            ) : (
                                <div className="divide-y divide-zinc-800">
                                    {topics.map(topic => (
                                        <div key={topic.id} className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center">
                                                    <FileText className="w-4 h-4 text-zinc-400" />
                                                </div>
                                                <div>
                                                    <div className="text-sm text-white font-medium mb-0.5">{topic.title}</div>
                                                    <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                                                        <span>By @{topic.author.username || "unknown"}</span>
                                                        <span>·</span>
                                                        <span>{topic.category.name}</span>
                                                        <span>·</span>
                                                        <span>{topic._count.replies} replies</span>
                                                        <span>·</span>
                                                        <span>{new Date(topic.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button onClick={() => handleDeleteTopic(topic)} className="p-1.5 text-zinc-400 hover:text-red-400 bg-zinc-800 hover:bg-zinc-700 rounded transition-colors" title="Delete Topic">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )
                        )}
                    </div>
                </div>
            </main>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">{editing ? "Edit Category" : "New Category"}</h2>
                            <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Name</label>
                                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: editing ? form.slug : generateSlug(e.target.value) })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Slug</label>
                                <input type="text" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Description</label>
                                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 bg-black border border-zinc-800 rounded-md text-sm text-white resize-none" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Color</label>
                                <div className="flex gap-2">
                                    {colors.map(c => (
                                        <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} className={`w-7 h-7 rounded ${c} ${form.color === c ? "ring-2 ring-offset-2 ring-offset-zinc-900 ring-white" : ""}`} />
                                    ))}
                                </div>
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

