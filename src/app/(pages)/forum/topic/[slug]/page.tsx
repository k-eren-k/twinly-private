"use client";

import { getForumTopic, createForumReply, updateForumReply, upvoteForumReply } from "@/app/actions/forum";
import Link from "next/link";
import {
    ArrowLeft, MessageSquare, Pin, CheckCircle, Lock, Eye,
    Clock, ThumbsUp, User, Reply as ReplyIcon, Share2,
    Bookmark, MoreHorizontal, Quote, ChevronRight, Award,
    Shield, Sparkles, Copy, Send, Hash, AlertCircle, Calendar, Info,
    Crown, Code, Bold, Italic, Link2, List, Heading1,
    ListOrdered, Image as ImageIcon, Table, Flag
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { MarkdownRenderer } from "@/components/forum/MarkdownRenderer";
import { useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- Types ---
interface TopicData {
    id: string;
    title: string;
    slug: string;
    content: string;
    isPinned: boolean;
    isLocked: boolean;
    isSolved: boolean;
    viewCount: number;
    createdAt: Date;
    author: { id: string; name: string | null; username: string; image?: string };
    category: { id: string; name: string; slug: string; color?: string };
    replies: {
        id: string;
        content: string;
        isAccepted: boolean;
        upvotes: number;
        createdAt: Date;
        author: { id: string; name: string | null; username: string; image?: string };
    }[];
}

// --- Components ---

function BackgroundPattern() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>
    );
}

function Avatar({ name, className, src }: { name: string; className?: string; src?: string }) {
    const colors = ["bg-indigo-500", "bg-emerald-500", "bg-violet-500", "bg-amber-500", "bg-rose-500", "bg-cyan-500"];
    const colorIndex = name.length % colors.length;
    return (
        <div className={cn(`flex items-center justify-center rounded-full text-white font-bold shrink-0 shadow-sm ${colors[colorIndex]}`, className)}>
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function TopicContent() {
    const { t } = useLanguage();
    const params = useParams();
    const slug = params.slug as string;
    const { data: session } = useSession();
    const [topic, setTopic] = useState<TopicData | null>(null);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [bookmarked, setBookmarked] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        async function loadTopic() {
            try {
                const data = await getForumTopic(slug);
                setTopic(data as TopicData);
            } catch (error) {
                console.error("Failed to load topic:", error);
            } finally {
                setLoading(false);
            }
        }
        loadTopic();
    }, [slug]);

    const formatDate = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    };

    const handleQuote = (name: string, content: string) => {
        const quoteText = `> **${name}** wrote:\n> ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}\n\n`;
        setReplyContent(prev => quoteText + prev);
        textareaRef.current?.focus();
    };

    const handleSubmitReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session?.user || !topic || !replyContent.trim()) return;

        setSubmitting(true);
        try {
            await createForumReply({ topicId: topic.id, content: replyContent });
            setReplyContent("");
            const data = await getForumTopic(slug);
            setTopic(data as TopicData);
            setTopic(data as TopicData);
            toast.success(t("forum.replyPosted"));
        } catch (error) {
            toast.error(t("forum.failedPostReply"));
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async (replyId: string) => {
        if (!session?.user) {
            toast.error(t("forum.mustLoggedInUpvote"));
            return;
        }
        try {
            await upvoteForumReply(replyId);
            // Refresh topic data
            const data = await getForumTopic(slug);
            setTopic(data as TopicData);
            toast.success(t("forum.upvoted"));
        } catch (error) {
            toast.error(t("forum.failedUpvote"));
        }
    };

    const handleMarkSolution = async (replyId: string) => {
        if (!session?.user || session.user.id !== topic?.author.id) {
            toast.error(t("forum.onlyAuthorMark"));
            return;
        }
        try {
            await updateForumReply(replyId, { isAccepted: true });
            // Refresh topic data
            const data = await getForumTopic(slug);
            setTopic(data as TopicData);
            toast.success(t("forum.markedSolution"));
        } catch (error) {
            toast.error(t("forum.failedMarkSolution"));
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;
    if (!topic) return <div className="min-h-screen flex items-center justify-center text-zinc-500">{t("forum.topicNotFound")}</div>;

    const acceptedReply = topic.replies.find(r => r.isAccepted);
    const otherReplies = topic.replies.filter(r => !r.isAccepted);

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans">
            <PublicNavbar />
            <BackgroundPattern />

            <main className="pt-32 pb-24 container mx-auto px-4 max-w-6xl">

                {/* --- Top Navigation --- */}
                <div className="flex items-center justify-between mb-8">
                    <Link href={`/forum/${topic.category.slug}`} className="flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-indigo-600 transition-colors group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        {topic.category.name}
                    </Link>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setBookmarked(!bookmarked)} className={cn("p-2 rounded-xl border transition-all", bookmarked ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 text-indigo-600" : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800")}>
                            <Bookmark className={cn("w-4 h-4", bookmarked && "fill-current")} />
                        </button>
                        <button onClick={() => toast.success(t("forum.linkCopied"))} className="p-2 rounded-xl border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300">
                            <Share2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-10">

                    {/* --- Main Content (OP + Replies) --- */}
                    <div className="lg:col-span-9 space-y-10">

                        {/* 1. Original Post */}
                        <article className="relative">
                            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-6 leading-tight">
                                {topic.title}
                            </h1>

                            <div className="flex gap-6">
                                {/* Vote/Meta Column */}
                                <div className="hidden md:flex flex-col items-center gap-4">
                                    <Avatar name={topic.author.username} className="w-12 h-12 shadow-md ring-4 ring-zinc-50 dark:ring-zinc-900" />
                                    <div className="h-full w-px bg-zinc-200 dark:bg-zinc-800" />
                                </div>

                                {/* Content Area */}
                                <div className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2rem] p-6 md:p-8 shadow-sm">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-3 md:hidden">
                                            <Avatar name={topic.author.username} className="w-8 h-8" />
                                            <span className="font-bold text-sm">{topic.author.username}</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {formatDate(topic.createdAt)}</span>
                                            <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> {topic.viewCount} {t("forum.views")}</span>
                                        </div>
                                    </div>

                                    <div className="prose dark:prose-invert prose-indigo max-w-none">
                                        <MarkdownRenderer content={topic.content} />
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {topic.isPinned && <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg uppercase">{t("forum.pinned")}</span>}
                                            {topic.isLocked && <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-black rounded-lg uppercase">{t("forum.locked")}</span>}
                                        </div>
                                        <button className="text-xs font-bold text-zinc-400 hover:text-rose-500 flex items-center gap-1.5 transition-colors">
                                            <Flag className="w-3.5 h-3.5" /> {t("forum.report")}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </article>

                        {/* 2. Accepted Solution */}
                        {acceptedReply && (
                            <section className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[2.2rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                                <div className="relative bg-white dark:bg-zinc-900 border-2 border-emerald-500/30 rounded-[2rem] overflow-hidden shadow-xl">
                                    <div className="bg-emerald-500 text-white px-6 py-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider">
                                        <CheckCircle className="w-4 h-4" /> {t("forum.bestAnswer")}
                                    </div>
                                    <div className="p-6 md:p-8">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Avatar name={acceptedReply.author.username} className="w-8 h-8" />
                                            <span className="font-bold">{acceptedReply.author.username}</span>
                                            <span className="text-xs text-zinc-500">{formatDate(acceptedReply.createdAt)}</span>
                                        </div>
                                        <div className="prose dark:prose-invert prose-emerald max-w-none">
                                            <MarkdownRenderer content={acceptedReply.content} />
                                        </div>
                                    </div>
                                </div>

                            </section>
                        )}

                        {/* 3. Replies List */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 px-2">
                                <MessageSquare className="w-5 h-5 text-indigo-500" />
                                {otherReplies.length} {t("forum.replies")}
                            </h3>

                            {otherReplies.map((reply) => (
                                <div key={reply.id} className="bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[1.5rem] p-6 transition-all hover:bg-white dark:hover:bg-zinc-900">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar name={reply.author.username} className="w-8 h-8" />
                                            <div className="min-w-0">
                                                <div className="font-bold text-sm truncate">{reply.author.username}</div>
                                                <div className="text-[10px] font-bold text-zinc-400 uppercase">{formatDate(reply.createdAt)}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 p-1 rounded-xl shadow-sm border border-zinc-100 dark:border-zinc-700">
                                            <button onClick={() => handleUpvote(reply.id)} className="p-2 hover:text-indigo-600 transition-colors">
                                                <ThumbsUp className="w-4 h-4" />
                                            </button>
                                            <span className="px-2 text-xs font-black">{reply.upvotes}</span>
                                        </div>
                                    </div>
                                    <div className="prose prose-sm dark:prose-invert max-w-none mb-6">
                                        <MarkdownRenderer content={reply.content} />
                                    </div>
                                    <div className="flex items-center justify-end gap-3">
                                        <button onClick={() => handleQuote(reply.author.username, reply.content)} className="text-xs font-bold text-zinc-500 hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
                                            <Quote className="w-3.5 h-3.5" /> {t("forum.quote")}
                                        </button>
                                        {session?.user?.id === topic.author.id && !topic.isSolved && (
                                            <button onClick={() => handleMarkSolution(reply.id)} className="text-xs font-bold text-emerald-600 hover:text-emerald-500 flex items-center gap-1.5 transition-colors">
                                                <Award className="w-3.5 h-3.5" /> {t("forum.markAsSolution")}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 4. Reply Form */}
                        {!topic.isLocked && (
                            <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2rem] overflow-hidden shadow-lg">
                                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 font-bold flex items-center gap-2">
                                    <ReplyIcon className="w-5 h-5 text-indigo-500" /> {t("forum.postReply")}
                                </div>
                                <div className="p-4 md:p-6 bg-zinc-50/50 dark:bg-zinc-900/50">
                                    <div className="flex items-center gap-1 mb-3">
                                        {[Bold, Italic, Code, Link2, Quote].map((Icon, i) => (
                                            <button key={i} className="p-2 rounded-lg hover:bg-white dark:hover:bg-zinc-800 text-zinc-400 hover:text-indigo-600 transition-all">
                                                <Icon className="w-4 h-4" />
                                            </button>
                                        ))}
                                    </div>
                                    <textarea
                                        ref={textareaRef}
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        placeholder={t("forum.writePlaceholder")}
                                        rows={6}
                                        className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                                    />
                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{t("forum.supportsMarkdown")}</div>
                                        <button
                                            onClick={handleSubmitReply}
                                            disabled={submitting || !replyContent.trim()}
                                            className="px-8 py-2.5 rounded-xl bg-indigo-600 text-[#0B0B0C] font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {submitting ? t("forum.posting") : t("forum.replyButton")}
                                            <Send className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </section>
                        )}

                    </div>

                    {/* --- Sidebar (Topic Info) --- */}
                    <aside className="lg:col-span-3 space-y-6">

                        {/* Topic Stats Card */}
                        <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                            <h4 className="font-bold text-xs uppercase tracking-widest text-zinc-400 mb-6 flex items-center justify-between">
                                {t("forum.aboutTopic")} <Info className="w-3 h-3" />
                            </h4>
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 flex items-center justify-center border border-zinc-100 dark:border-zinc-700 shadow-sm">
                                        <User className="w-4 h-4 text-zinc-400" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">{t("forum.topicStarter")}</div>
                                        <div className="text-sm font-bold truncate">{topic.author.username}</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                                    <div>
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase">{t("forum.replies")}</div>
                                        <div className="text-lg font-black">{topic.replies.length}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase">{t("forum.views")}</div>
                                        <div className="text-lg font-black">{topic.viewCount}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Author Role Badge Card */}
                        <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-100 dark:border-indigo-900/30">
                            <h4 className="font-bold text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">{t("forum.topicSecurity")}</h4>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-medium">
                                    <Shield className="w-4 h-4 text-emerald-500" />
                                    {t("forum.verifiedDiscussion")}
                                </div>
                                <div className="flex items-center gap-2 text-sm font-medium">
                                    <Sparkles className="w-4 h-4 text-amber-500" />
                                    {t("forum.communityInsight")}
                                </div>
                            </div>
                        </div>

                    </aside>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default function TopicPage() {
    return (
        <LanguageProvider>
            <TopicContent />
        </LanguageProvider>
    );
}