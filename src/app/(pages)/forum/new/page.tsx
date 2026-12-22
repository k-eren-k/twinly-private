"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft, Hash, Sparkles, AlertCircle, Bold, Italic, Code,
    Link2, List, Quote, Eye, Edit3, Send, ChevronDown,
    FileText, Lightbulb, HelpCircle, Heading1, ListOrdered,
    Image as ImageIcon, Table, Info, CheckCircle2
} from "lucide-react";
import { MarkdownPreview } from "@/components/forum/MarkdownRenderer";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { getForumCategories, createForumTopic } from "@/app/actions/forum";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- Types ---
interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    color: string | null;
    isLocked: boolean;
}

// --- Background Pattern ---
function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px]" />
        </div>
    );
}

function NewTopicContent() {
    const { t } = useLanguage();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: session, status } = useSession();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const [categoryId, setCategoryId] = useState(searchParams.get("category") || "");
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    useEffect(() => {
        async function loadCategories() {
            try {
                const data = await getForumCategories();
                setCategories(data.filter((c: any) => !c.isLocked) as Category[]);
            } catch (error) {
                console.error("Failed to load categories:", error);
            } finally {
                setLoading(false);
            }
        }
        loadCategories();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session?.user) {
            toast.error(t("forum.mustBeLoggedIn"));
            router.push("/login");
            return;
        }

        if (!categoryId || !title.trim() || !content.trim()) {
            toast.error(t("forum.fillAllFields"));
            return;
        }

        setSubmitting(true);
        try {
            const topic = await createForumTopic({
                categoryId,
                title: title.trim(),
                content: content.trim()
            });
            toast.success(t("forum.topicCreated"));
            router.push(`/forum/topic/${topic.slug}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : t("forum.failedCreateTopic"));
        } finally {
            setSubmitting(false);
        }
    };

    const insertFormatting = (format: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = content.substring(start, end);
        let newText = '';

        switch (format) {
            case 'bold': newText = `**${selectedText || 'bold text'}**`; break;
            case 'italic': newText = `*${selectedText || 'italic text'}*`; break;
            case 'heading': newText = `\n### ${selectedText || 'Heading'}\n`; break;
            case 'code': newText = `\`${selectedText || 'code'}\``; break;
            case 'codeblock': newText = `\n\`\`\`\n${selectedText || 'code'}\n\`\`\`\n`; break;
            case 'link': newText = `[${selectedText || 'link text'}](url)`; break;
            case 'quote': newText = `\n> ${selectedText || 'quote'}`; break;
            case 'list-ul': newText = `\n- ${selectedText || 'item'}`; break;
            case 'list-ol': newText = `\n1. ${selectedText || 'item'}`; break;
        }

        const newContent = content.substring(0, start) + newText + content.substring(end);
        setContent(newContent);
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + newText.length, start + newText.length);
        }, 0);
    };

    if (status === "loading" || loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-background">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-24">
                <div className="container mx-auto px-4 max-w-6xl">

                    {/* Header */}
                    <div className="mb-10 flex items-center justify-between">
                        <div>
                            <Link href="/forum" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-indigo-600 mb-4 transition-colors group">
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                {t("forum.backToForum")}
                            </Link>
                            <h1 className="text-3xl font-bold tracking-tight">{t("forum.createNewTopic")}</h1>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-10">
                        {/* Main Form */}
                        <div className="lg:col-span-8 space-y-8">
                            <form onSubmit={handleSubmit} className="space-y-8">

                                {/* 1. Category Selection */}
                                <section>
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                                            <Hash className="w-3.5 h-3.5 text-indigo-500" />
                                        </div>
                                        <h2 className="font-bold text-sm uppercase tracking-wider text-zinc-400">{t("forum.selectCategory")}</h2>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {categories.map(cat => (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() => setCategoryId(cat.id)}
                                                className={cn(
                                                    "flex items-start gap-4 p-4 rounded-2xl border transition-all text-left group",
                                                    categoryId === cat.id
                                                        ? "border-indigo-500 bg-indigo-50/30 dark:bg-indigo-500/5 ring-1 ring-indigo-500"
                                                        : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform",
                                                    cat.color || "bg-zinc-800"
                                                )}>
                                                    <Hash className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-bold text-sm mb-0.5">{cat.name}</div>
                                                    <div className="text-xs text-zinc-500 line-clamp-1">{cat.description}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                {/* 2. Title & Content Card */}
                                <div className="rounded-[2rem] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
                                    <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={e => setTitle(e.target.value)}
                                            placeholder={t("forum.subjectPlaceholder")}
                                            className="w-full text-xl md:text-2xl font-bold bg-transparent border-none outline-none placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                                            required
                                            maxLength={200}
                                        />
                                    </div>

                                    {/* Editor Toolbar */}
                                    <div className="flex items-center justify-between px-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                                        <div className="flex items-center gap-1">
                                            {[
                                                { icon: Bold, action: 'bold', label: 'Bold' },
                                                { icon: Italic, action: 'italic', label: 'Italic' },
                                                { icon: Heading1, action: 'heading', label: 'Heading' },
                                                { icon: List, action: 'list-ul', label: 'Bullet List' },
                                                { icon: ListOrdered, action: 'list-ol', label: 'Numbered List' },
                                                { icon: Code, action: 'code', label: 'Inline Code' },
                                                { icon: Quote, action: 'quote', label: 'Quote' },
                                            ].map((btn) => (
                                                <button
                                                    key={btn.action}
                                                    type="button"
                                                    onClick={() => insertFormatting(btn.action)}
                                                    className="p-2 rounded-lg hover:bg-white dark:hover:bg-zinc-700 text-zinc-500 hover:text-indigo-500 transition-colors"
                                                    title={btn.label}
                                                >
                                                    <btn.icon className="w-4 h-4" />
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex bg-zinc-200 dark:bg-zinc-700 p-1 rounded-lg">
                                            <button
                                                type="button"
                                                onClick={() => setShowPreview(false)}
                                                className={cn("px-3 py-1 text-xs font-bold rounded-md transition-all", !showPreview ? "bg-white dark:bg-zinc-900 shadow-sm" : "text-zinc-500")}
                                            >
                                                {t("forum.write")}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowPreview(true)}
                                                className={cn("px-3 py-1 text-xs font-bold rounded-md transition-all", showPreview ? "bg-white dark:bg-zinc-900 shadow-sm" : "text-zinc-500")}
                                            >
                                                {t("forum.preview")}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Textarea Area */}
                                    <div className="relative">
                                        {!showPreview ? (
                                            <textarea
                                                ref={textareaRef}
                                                value={content}
                                                onChange={e => setContent(e.target.value)}
                                                placeholder={t("forum.markdownPlaceholder")}
                                                rows={16}
                                                className="w-full p-8 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed"
                                                required
                                            />
                                        ) : (
                                            <div className="w-full p-8 min-h-[400px] prose dark:prose-invert prose-indigo max-w-none">
                                                <MarkdownPreview content={content || "*Nothing to preview yet...*"} />
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/30 flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        <span>{t("forum.markdownEnabled")}</span>
                                        <span>{content.length} {t("forum.characters")}</span>
                                    </div>
                                </div>

                                {/* Submit Actions */}
                                <div className="flex items-center justify-end gap-4">
                                    <button
                                        type="button"
                                        onClick={() => router.back()}
                                        className="px-6 py-3 font-bold text-zinc-500 hover:text-zinc-900 transition-colors"
                                    >
                                        {t("forum.discard")}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting || !categoryId || !title.trim() || !content.trim()}
                                        className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C] font-bold shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
                                        {t("forum.postDiscussion")}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Sidebar Tips */}
                        <div className="lg:col-span-4 space-y-6">

                            <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                                <h3 className="font-bold flex items-center gap-2 mb-4">
                                    <Lightbulb className="w-5 h-5 text-amber-500" />
                                    {t("forum.writingTips")}
                                </h3>

                                <ul className="space-y-4">
                                    {[
                                        { title: t("forum.tip1Title"), desc: t("forum.tip1Desc") },
                                        { title: t("forum.tip2Title"), desc: t("forum.tip2Desc") },
                                        { title: t("forum.tip3Title"), desc: t("forum.tip3Desc") },
                                    ].map((tip, i) => (
                                        <li key={i} className="flex gap-3">
                                            <div className="w-5 h-5 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold">{tip.title}</div>
                                                <div className="text-xs text-zinc-500">{tip.desc}</div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/30 dark:bg-indigo-500/5">
                                <h3 className="font-bold flex items-center gap-2 mb-3">
                                    <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                                    {t("forum.communityRules")}
                                </h3>
                                <p className="text-xs text-indigo-700/70 dark:text-indigo-300/50 leading-relaxed mb-4">
                                    {t("forum.rule1")} {t("forum.rule2")}
                                </p>
                                <Link href="/community/guidelines" className="text-xs font-bold text-indigo-600 hover:underline">
                                    {t("forum.fullGuidelines")} &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default function NewTopicPage() {
    return (
        <LanguageProvider>
            <NewTopicContent />
        </LanguageProvider>
    );
}
