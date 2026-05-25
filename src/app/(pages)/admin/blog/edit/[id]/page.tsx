"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BlogForm } from "../../_components/BlogForm";
import { Loader2 } from "lucide-react";
import { getBlogPostById } from "@/app/actions/blog";
import { toast } from "sonner";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function EditBlogPostPage() {
    const params = useParams();
    const router = useRouter();
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchPost(params.id as string);
        }
    }, [params.id]);

    const fetchPost = async (id: string) => {
        try {
            const result = await getBlogPostById(id);
            if (result.success && result.data) {
                setPost(result.data);
            } else {
                toast.error("Failed to fetch post");
                router.push("/admin/blog");
            }
        } catch (error) {
            console.error("Error fetching post:", error);
            toast.error("Error fetching post");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
            <AdminSidebar />
            <main className="flex-1 p-8">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                    </div>
                ) : post ? (
                    <BlogForm initialData={post} isEditing={true} />
                ) : (
                    <div className="text-center text-zinc-500">Post not found</div>
                )}
            </main>
        </div>
    );
}
