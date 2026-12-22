"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ArrowLeft, Save, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { getDocArticleById, updateDocArticle, getAllDocCategories } from "@/app/actions/docs";
import Link from "next/link";

interface PageProps {
    params: Promise<{ id: string }>;
}

interface Article {
    id: string;
    title: string;
    slug: string;
    content: string;
    isPublished: boolean;
    categoryId: string;
    category: { id: string; name: string; slug: string };
}

interface Category {
    id: string;
    name: string;
    slug: string;
}

export default function EditDocArticlePage({ params }: PageProps) {
    const { id } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [article, setArticle] = useState<Article | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [form, setForm] = useState({
        title: "",
        slug: "",
        content: "",
        categoryId: "",
        isPublished: false
    });

    useEffect(() => {
        async function load() {
            try {
                const [articleData, categoriesData] = await Promise.all([
                    getDocArticleById(id),
                    getAllDocCategories()
                ]);

                if (articleData) {
                    setArticle(articleData as Article);
                    setForm({
                        title: articleData.title,
                        slug: articleData.slug,
                        content: articleData.content,
                        categoryId: articleData.categoryId,
                        isPublished: articleData.isPublished
                    });
                }
                setCategories(categoriesData as Category[]);
            } catch (error) {
                toast.error("Failed to load article");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [id]);

    async function handleSave() {
        if (!form.title || !form.slug) {
            toast.error("Title and slug are required");
            return;
        }

        setSaving(true);
        try {
            await updateDocArticle(id, form);
            toast.success("Article saved");
            router.push("/admin/docs");
        } catch (error) {
            toast.error("Failed to save article");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950">
                <AdminSidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950">
                <AdminSidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-xl font-bold mb-2">Article Not Found</h2>
                        <Link href="/admin/docs" className="text-indigo-600 hover:underline">
                            Back to Docs
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950">
            <AdminSidebar />

            <div className="flex-1 overflow-y-auto">
                <div className="p-8 max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/docs"
                                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold">Edit Article</h1>
                                <p className="text-zinc-500">{article.category.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setForm({ ...form, isPublished: !form.isPublished })}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-colors ${form.isPublished
                                        ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                                        : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    }`}
                            >
                                {form.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                {form.isPublished ? "Published" : "Draft"}
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-[#0B0B0C] font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Title</label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Slug</label>
                                <input
                                    type="text"
                                    value={form.slug}
                                    onChange={e => setForm({ ...form, slug: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Category</label>
                            <select
                                value={form.categoryId}
                                onChange={e => setForm({ ...form, categoryId: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                            >
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Content (Markdown)</label>
                            <textarea
                                value={form.content}
                                onChange={e => setForm({ ...form, content: e.target.value })}
                                rows={20}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono text-sm resize-none"
                                placeholder="# Article Title&#10;&#10;Write your documentation here..."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
