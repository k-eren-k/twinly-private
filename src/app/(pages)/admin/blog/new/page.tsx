"use client";

import { BlogForm } from "../_components/BlogForm";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function NewBlogPostPage() {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
            <AdminSidebar />
            <main className="flex-1 p-8">
                <BlogForm />
            </main>
        </div>
    );
}

