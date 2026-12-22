"use client";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { BulkEmailForm } from "@/components/admin/BulkEmailForm";
import { Mail, ChevronRight, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function BulkEmailPage() {
    return (
        <div className="min-h-screen bg-background text-zinc-100 flex font-sans selection:bg-blue-500/30">
            <AdminSidebar />

            <main className="flex-1 min-h-screen flex flex-col relative overflow-hidden">
                {/* Decorative Background Lights */}
                <div className="absolute top-0 left-0 w-full h-96 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />

                {/* Header */}
                <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="p-2 hover:bg-zinc-800 rounded-lg transition-colors group">
                            <LayoutDashboard className="w-5 h-5 text-zinc-400 group-hover:text-white" />
                        </Link>
                        <ChevronRight className="w-4 h-4 text-zinc-600" />
                        <div>
                            <h1 className="text-lg font-semibold tracking-tight">Bulk Marketing</h1>
                            <p className="text-xs text-zinc-500">Communications & Outreach</p>
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-5xl mx-auto w-full space-y-8 relative z-0">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                            <Mail className="w-5 h-5 text-indigo-400" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight">Send Newsletter</h2>
                    </div>

                    <BulkEmailForm />
                </div>
            </main>
        </div>
    );
}
