"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Plus, Edit2, Trash2, FileText, FolderPlus, Eye, EyeOff, Save, X, ChevronDown, ChevronRight, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { getAllDocCategories, createDocCategory, updateDocCategory, deleteDocCategory, createDocArticle, updateDocArticle, deleteDocArticle } from "@/app/actions/docs";
import Link from "next/link";

interface DocArticle { id: string; title: string; slug: string; isPublished: boolean; }
interface DocCategory { id: string; name: string; slug: string; icon: string | null; articles: DocArticle[]; _count: { articles: number }; }

export default function AdminDocsPage() {
    const [categories, setCategories] = useState<DocCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [showCatModal, setShowCatModal] = useState(false);
    const [editingCat, setEditingCat] = useState<DocCategory | null>(null);
    const [catForm, setCatForm] = useState({ name: "", slug: "", icon: "" });
    const [showArtModal, setShowArtModal] = useState(false);
    const [editingArt, setEditingArt] = useState<{ categoryId: string; article?: DocArticle } | null>(null);
    const [artForm, setArtForm] = useState({ title: "", slug: "", content: "", isPublished: false });

    useEffect(() => { loadData(); }, []);

    async function loadData() {
        setLoading(true);
        try { setCategories(await getAllDocCategories() as DocCategory[]); } catch { toast.error("Failed to load"); } finally { setLoading(false); }
    }

    const openCatModal = (cat?: DocCategory) => {
        setEditingCat(cat || null);
        setCatForm(cat ? { name: cat.name, slug: cat.slug, icon: cat.icon || "" } : { name: "", slug: "", icon: "" });
        setShowCatModal(true);
    };

    const saveCat = async () => {
        if (!catForm.name || !catForm.slug) return toast.error("Name and slug required");
        try {
            if (editingCat) await updateDocCategory(editingCat.id, catForm); else await createDocCategory(catForm);
            toast.success(editingCat ? "Updated" : "Created");
            setShowCatModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    };

    const deleteCat = async (id: string) => {
        if (!confirm("Delete category and all articles?")) return;
        await deleteDocCategory(id);
        toast.success("Deleted");
        loadData();
    };

    const openArtModal = (categoryId: string, article?: DocArticle) => {
        setEditingArt({ categoryId, article });
        setArtForm(article ? { title: article.title, slug: article.slug, content: "", isPublished: article.isPublished } : { title: "", slug: "", content: "", isPublished: false });
        setShowArtModal(true);
    };

    const saveArt = async () => {
        if (!artForm.title || !artForm.slug) return toast.error("Title and slug required");
        try {
            if (editingArt?.article) await updateDocArticle(editingArt.article.id, artForm);
            else if (editingArt) await createDocArticle({ categoryId: editingArt.categoryId, ...artForm });
            toast.success(editingArt?.article ? "Updated" : "Created");
            setShowArtModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    };

    const deleteArt = async (id: string) => {
        if (!confirm("Delete article?")) return;
        await deleteDocArticle(id);
        toast.success("Deleted");
        loadData();
    };

    const togglePub = async (art: DocArticle) => {
        await updateDocArticle(art.id, { isPublished: !art.isPublished });
        toast.success(art.isPublished ? "Unpublished" : "Published");
        loadData();
    };

    const toggleExp = (id: string) => {
        const n = new Set(expanded);
        n.has(id) ? n.delete(id) : n.add(id);
        setExpanded(n);
    };

    const genSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const totalArts = categories.reduce((s, c) => s + c._count.articles, 0);

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />
            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Docs</h1>
                    <button onClick={() => openCatModal()} className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300">
                        <FolderPlus className="w-3.5 h-3.5" />New Category
                    </button>
                </header>

                <div className="p-6">
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {[{ label: "Categories", value: categories.length }, { label: "Articles", value: totalArts }, { label: "Published", value: categories.reduce((s, c) => s + c.articles.filter(a => a.isPublished).length, 0) }].map(s => (
                            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center"><div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div></div>
                        ) : categories.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">No categories yet</div>
                        ) : (
                            <div className="divide-y divide-zinc-800">
                                {categories.map(cat => (
                                    <div key={cat.id}>
                                        <div className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800/50">
                                            <button onClick={() => toggleExp(cat.id)} className="flex items-center gap-3">
                                                {expanded.has(cat.id) ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                                                <BookOpen className="w-4 h-4 text-zinc-400" />
                                                <div className="text-left">
                                                    <span className="text-sm text-white">{cat.name}</span>
                                                    <span className="text-xs text-zinc-500 ml-2">{cat._count.articles} articles</span>
                                                </div>
                                            </button>
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => openArtModal(cat.id)} className="p-1.5 text-zinc-400 hover:text-green-400"><Plus className="w-4 h-4" /></button>
                                                <button onClick={() => openCatModal(cat)} className="p-1.5 text-zinc-400 hover:text-white"><Edit2 className="w-4 h-4" /></button>
                                                <button onClick={() => deleteCat(cat.id)} className="p-1.5 text-zinc-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                        {expanded.has(cat.id) && (
                                            <div className="border-t border-zinc-800 bg-zinc-950/50">
                                                {cat.articles.length === 0 ? (
                                                    <div className="p-4 pl-12 text-xs text-zinc-500">No articles. <button onClick={() => openArtModal(cat.id)} className="text-white hover:underline">Add one</button></div>
                                                ) : cat.articles.map(art => (
                                                    <div key={art.id} className="flex items-center justify-between px-4 py-2 pl-12 hover:bg-zinc-800/30">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="w-3.5 h-3.5 text-zinc-500" />
                                                            <span className="text-sm text-white">{art.title}</span>
                                                            <span className="text-xs text-zinc-600">/{art.slug}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button onClick={() => togglePub(art)} className={`p-1 ${art.isPublished ? "text-green-400" : "text-zinc-400"}`}>
                                                                {art.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                                            </button>
                                                            <Link href={`/admin/docs/edit/${art.id}`} className="p-1 text-zinc-400 hover:text-white"><Edit2 className="w-3.5 h-3.5" /></Link>
                                                            <button onClick={() => deleteArt(art.id)} className="p-1 text-zinc-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {showCatModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">{editingCat ? "Edit Category" : "New Category"}</h2>
                            <button onClick={() => setShowCatModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div><label className="block text-xs text-zinc-400 mb-1.5">Name</label><input type="text" value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value, slug: editingCat ? catForm.slug : genSlug(e.target.value) })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" /></div>
                            <div><label className="block text-xs text-zinc-400 mb-1.5">Slug</label><input type="text" value={catForm.slug} onChange={e => setCatForm({ ...catForm, slug: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" /></div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowCatModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={saveCat} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">Save</button>
                        </div>
                    </div>
                </div>
            )}

            {showArtModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">{editingArt?.article ? "Edit Article" : "New Article"}</h2>
                            <button onClick={() => setShowArtModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div><label className="block text-xs text-zinc-400 mb-1.5">Title</label><input type="text" value={artForm.title} onChange={e => setArtForm({ ...artForm, title: e.target.value, slug: editingArt?.article ? artForm.slug : genSlug(e.target.value) })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" /></div>
                            <div><label className="block text-xs text-zinc-400 mb-1.5">Slug</label><input type="text" value={artForm.slug} onChange={e => setArtForm({ ...artForm, slug: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white" /></div>
                            <div><label className="block text-xs text-zinc-400 mb-1.5">Content (Markdown)</label><textarea value={artForm.content} onChange={e => setArtForm({ ...artForm, content: e.target.value })} rows={10} className="w-full px-3 py-2 bg-black border border-zinc-800 rounded-md text-sm text-white font-mono resize-none" /></div>
                            <div className="flex items-center gap-2"><input type="checkbox" id="pub" checked={artForm.isPublished} onChange={e => setArtForm({ ...artForm, isPublished: e.target.checked })} className="w-4 h-4 rounded bg-black border-zinc-700" /><label htmlFor="pub" className="text-xs text-zinc-400">Publish immediately</label></div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowArtModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={saveArt} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

