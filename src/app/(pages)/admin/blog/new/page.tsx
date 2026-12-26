"use client";

import { BlogForm } from "../_components/BlogForm";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function NewBlogPostPage() {
    return (
        <div className="w-full">
            <AdminSidebar />
            <main className="flex-1 p-8">
                <BlogForm />
            </main>
        </div>
    );
}

