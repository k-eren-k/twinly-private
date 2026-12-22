"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Plus, Pencil, Trash2, Calendar, ExternalLink, Search, Eye, EyeOff } from "lucide-react";
import { getBlogPosts, deleteBlogPost } from "@/app/actions/blog";
import { toast } from "sonner";

interface BlogPost {
    id: string;
    title: string;
    slug: string;
    category: string;
    author: string;
    published: boolean;
    createdAt: Date;
    _count?: { views: number };
}

export default function AdminBlogPage() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const result = await getBlogPosts();
            if (result.success && result.data) {
                setPosts(result.data);
            }
        } catch (error) {
            toast.error("Failed to fetch posts");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this post?")) return;
        try {
            const result = await deleteBlogPost(id);
            if (result.success) {
                toast.success("Post deleted");
                fetchPosts();
            }
        } catch {
            toast.error("Failed to delete");
        }
    };

    const filteredPosts = posts.filter(post => {
        if (!searchQuery) return true;
        return post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.author.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
        <div className="w-full">
            <AdminSidebar />

            <main className="w-full">
                <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">Blog</h1>
                    <Link
                        href="/admin/blog/new"
                        className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300 transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        New Post
                    </Link>
                </header>

                <div>
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {[
                            { label: "Total Posts", value: posts.length },
                            { label: "Published", value: posts.filter(p => p.published).length },
                            { label: "Drafts", value: posts.filter(p => !p.published).length }
                        ].map(s => (
                            <div key={s.label} className="bg-card border border-border rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-3 mb-4">
                        <div className="relative flex-1 max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search posts..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full h-9 pl-9 pr-3 bg-card border border-border rounded-md text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-border"
                            />
                        </div>
                    </div>

                    {/* Posts Table */}
                    <div className="bg-card border border-border rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-border border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : filteredPosts.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">No posts found</div>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Title</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Author</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Category</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Status</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Date</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3 w-28"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {filteredPosts.map(post => (
                                        <tr key={post.id} className="hover:bg-zinc-800/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm text-white">{post.title}</p>
                                                    <p className="text-xs text-muted-foreground">/{post.slug}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-zinc-400">{post.author}</td>
                                            <td className="px-4 py-3">
                                                <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400">{post.category}</span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1.5 text-xs ${post.published ? "text-green-400" : "text-muted-foreground"}`}>
                                                    {post.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                                    {post.published ? "Published" : "Draft"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">
                                                {new Date(post.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    <Link href={`/blog/${post.slug}`} target="_blank" className="p-1.5 text-zinc-400 hover:text-white"><ExternalLink className="w-4 h-4" /></Link>
                                                    <Link href={`/admin/blog/edit/${post.id}`} className="p-1.5 text-zinc-400 hover:text-white"><Pencil className="w-4 h-4" /></Link>
                                                    <button onClick={() => handleDelete(post.id)} className="p-1.5 text-zinc-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

