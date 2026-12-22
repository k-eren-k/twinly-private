"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
    ArrowLeft, Send, CheckCircle2, Clock, User, ShieldCheck,
    Zap, Tag, Layers, MessageSquarePlus, CornerDownRight,
    Loader2, MessageSquare, AlertCircle, Calendar, Hash
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// --- MODERN BENTO CARD ---
const BentoCard = ({ children, className, delay = 0, noHover = false }: { children: React.ReactNode, className?: string, delay?: number, noHover?: boolean }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay, ease: "easeOut" }}
        className={cn(
            "relative overflow-hidden rounded-[32px] border border-zinc-200/60 bg-white/60 p-6 dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-xl",
            !noHover && "transition-all duration-300 hover:shadow-2xl hover:shadow-zinc-200/50 dark:hover:shadow-black/50",
            className
        )}
    >
        {children}
    </motion.div>
);

// --- STATUS HELPER ---
const getStatusStyle = (status: string) => {
    switch (status) {
        case "OPEN": return { label: "Active", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500", border: "border-emerald-200 dark:border-emerald-900/50" };
        case "PENDING": return { label: "Pending", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500", border: "border-amber-200 dark:border-amber-900/50" };
        case "RESOLVED": return { label: "Resolved", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500", border: "border-blue-200 dark:border-blue-900/50" };
        case "CLOSED": return { label: "Closed", color: "text-zinc-500 dark:text-zinc-400", bg: "bg-zinc-500", border: "border-zinc-200 dark:border-zinc-800/50" };
        default: return { label: status, color: "text-zinc-500", bg: "bg-zinc-500", border: "border-zinc-200" };
    }
};

export default function TicketDetailPage({ params }: { params: Promise<{ ticketId: string }> }) {
    const { ticketId } = use(params);
    const { t } = useLanguage();
    const { data: session } = useSession();
    
    const [ticket, setTicket] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (session?.user?.id) fetchTicket();
    }, [session, ticketId]);

    const fetchTicket = async () => {
        try {
            // Burada API çağrınızı simüle ediyorum, kendi endpoint'inizi kullanın
            const response = await fetch(`/api/tickets/${ticketId}`);
            const data = await response.json();
            if (data.ticket) setTicket(data.ticket);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const sendReply = async () => {
        if (!reply.trim() || sending) return;
        setSending(true);
        try {
            await fetch(`/api/tickets/${ticketId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: reply,
                    senderId: session?.user?.id,
                    senderName: session?.user?.name || "User"
                })
            });
            setReply("");
            fetchTicket();
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-zinc-50/50 dark:bg-black">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-violet-600" />
                    <p className="animate-pulse font-medium text-zinc-400">Loading ticket details...</p>
                </div>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-zinc-50/50 dark:bg-black">
                <BentoCard className="flex flex-col items-center text-center p-12">
                    <div className="mb-6 rounded-full bg-amber-100 p-4 dark:bg-amber-900/20">
                        <AlertCircle className="h-10 w-10 text-amber-600 dark:text-amber-400" />
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{t("public.support.ticketNotFound") || "Ticket Not Found"}</h2>
                    <p className="mb-8 text-zinc-500">{t("public.support.ticketNotFoundDesc") || "This ticket doesn't exist or you don't have access."}</p>
                    <Link href="/dashboard/support">
                        <Button className="rounded-full bg-zinc-900 px-8 hover:bg-zinc-800 dark:bg-white dark:text-black">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("public.support.backToSupport") || "Back to Support"}
                        </Button>
                    </Link>
                </BentoCard>
            </div>
        );
    }

    const statusStyle = getStatusStyle(ticket.status);

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-20 text-zinc-900 dark:bg-background dark:text-zinc-100">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[-10%] right-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-violet-500/10 blur-[120px]" />
            <div className="fixed bottom-[-10%] left-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">

                {/* --- HEADER NAVIGATION --- */}
                <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                    <Link
                        href="/dashboard/support"
                        className="group flex items-center gap-2 text-sm font-semibold text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-white"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition-all group-hover:-translate-x-1 dark:bg-zinc-800">
                            <ArrowLeft className="h-4 w-4" />
                        </div>
                        {t("public.support.backToSupport") || "Back to Support"}
                    </Link>

                    <div className={cn("flex items-center gap-2 rounded-full border px-4 py-1.5 shadow-sm backdrop-blur-md", statusStyle.border, "bg-white/50 dark:bg-zinc-900/50")}>
                        <span className={cn("relative flex h-2.5 w-2.5")}>
                            {ticket.status === "OPEN" && <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", statusStyle.bg)} />}
                            <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", statusStyle.bg)} />
                        </span>
                        <span className={cn("text-xs font-bold uppercase tracking-wide", statusStyle.color)}>{statusStyle.label}</span>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">

                    {/* --- LEFT SIDEBAR: DETAILS --- */}
                    <aside className="lg:col-span-4 lg:sticky lg:top-32 h-fit space-y-6">
                        <BentoCard delay={0.1} noHover>
                            <div className="mb-6 flex items-center gap-2 text-zinc-400">
                                <Layers className="h-4 w-4 text-violet-500" />
                                <h3 className="text-xs font-bold uppercase tracking-widest">{t("public.support.ticketDetails") || "Details"}</h3>
                            </div>

                            <div className="space-y-6">
                                {/* Category */}
                                <div className="group rounded-2xl bg-zinc-50 p-4 transition-colors hover:bg-zinc-100 dark:bg-zinc-900/50 dark:hover:bg-zinc-800/50">
                                    <p className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                        <Tag className="h-3 w-3" /> {t("public.support.category")}
                                    </p>
                                    <p className="text-lg font-bold capitalize text-zinc-900 dark:text-white">{ticket.category}</p>
                                </div>

                                {/* Priority & ID */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900/50">
                                        <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                            <Zap className="h-3 w-3" /> Priority
                                        </p>
                                        <div className="flex gap-1">
                                            {[1, 2, 3].map(i => <div key={i} className={`h-1.5 w-4 rounded-full ${i <= 2 ? 'bg-violet-500' : 'bg-zinc-200 dark:bg-zinc-700'}`} />)}
                                        </div>
                                    </div>
                                    <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900/50">
                                        <p className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                            <Hash className="h-3 w-3" /> Ticket ID
                                        </p>
                                        <p className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400">#{ticket.id.slice(0, 8)}</p>
                                    </div>
                                </div>

                                {/* Dates */}
                                <div className="space-y-3 px-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="flex items-center gap-2 text-zinc-500"><Calendar className="h-4 w-4" /> Created</span>
                                        <span className="font-medium">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="flex items-center gap-2 text-zinc-500"><Clock className="h-4 w-4" /> Last Activity</span>
                                        <span className="font-medium">{new Date().toLocaleDateString()}</span> {/* Gerçek veri varsa güncellenmeli */}
                                    </div>
                                </div>

                                {ticket.status !== 'CLOSED' && ticket.status !== 'RESOLVED' && (
                                    <div className="pt-4">
                                        <Button
                                            variant="outline"
                                            className="w-full rounded-xl border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-400 dark:hover:bg-emerald-900/20"
                                        >
                                            <CheckCircle2 className="mr-2 h-4 w-4" />
                                            {t("public.support.markResolved") || "Mark as Resolved"}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </BentoCard>

                        {/* Support Promo Card */}
                        <BentoCard delay={0.2} className="border-0 bg-gradient-to-br from-violet-600 to-indigo-700 text-[#0B0B0C] shadow-xl shadow-violet-500/20" noHover>
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <ShieldCheck className="h-6 w-6 text-white" />
                            </div>
                            <h3 className="mb-2 font-bold">{t("public.support.supportTeam")}</h3>
                            <p className="text-sm leading-relaxed text-white/80">
                                {t("public.support.responseTime") || "We usually respond within a few hours. Thanks for your patience!"}
                            </p>
                        </BentoCard>
                    </aside>

                    {/* --- RIGHT CONTENT: CONVERSATION --- */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Title Section */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                            <h1 className="text-3xl font-black leading-tight text-zinc-900 dark:text-white md:text-4xl">
                                {ticket.subject}
                            </h1>
                            <div className="mt-2 flex items-center gap-2 text-sm text-zinc-500">
                                <span className="flex items-center gap-1"><User className="h-3 w-3" /> {t("public.support.startedBy") || "You"}</span>
                                <span>•</span>
                                <span>{ticket.messages?.length || 0} {t("public.support.entries") || "messages"}</span>
                            </div>
                        </motion.div>

                        {/* Message Thread */}
                        <div className="space-y-6">
                            {ticket.messages?.map((msg: any, idx: number) => {
                                const isAgent = msg.isAdmin;
                                return (
                                    <motion.div
                                        key={msg.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 + idx * 0.05 }}
                                    >
                                        <BentoCard
                                            noHover
                                            className={cn(
                                                "relative overflow-visible border-l-4 transition-all",
                                                isAgent
                                                    ? "border-l-violet-500 bg-violet-50/50 dark:bg-violet-900/10 dark:border-l-violet-500 border-y-transparent border-r-transparent"
                                                    : "border-l-zinc-300 dark:border-l-zinc-700"
                                            )}
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                                {/* Avatar */}
                                                <div className={cn(
                                                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm",
                                                    isAgent ? "bg-violet-600 text-white" : "bg-white text-zinc-500 dark:bg-zinc-800"
                                                )}>
                                                    {isAgent ? <ShieldCheck className="h-6 w-6" /> : <User className="h-6 w-6" />}
                                                </div>

                                                <div className="flex-1 space-y-2">
                                                    {/* Header */}
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <span className="font-bold text-zinc-900 dark:text-white">{msg.senderName}</span>
                                                            {isAgent && (
                                                                <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                                                    Agent
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-xs font-medium text-zinc-400">{new Date(msg.createdAt).toLocaleString()}</span>
                                                    </div>

                                                    {/* Content */}
                                                    <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                                                        {msg.content}
                                                    </div>
                                                </div>
                                            </div>
                                        </BentoCard>
                                    </motion.div>
                                );
                            })}
                        </div>

                        {/* Reply Box */}
                        {ticket.status !== 'CLOSED' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="sticky bottom-6 z-20"
                            >
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-50 via-zinc-50 to-transparent dark:from-[#09090b] dark:via-[#09090b] h-[150%] bottom-0" />
                                
                                <BentoCard className="border-zinc-300 shadow-2xl shadow-violet-900/10 dark:border-zinc-700 dark:shadow-black/50" noHover>
                                    <div className="mb-4 flex items-center gap-2 text-zinc-500">
                                        <MessageSquarePlus className="h-4 w-4 text-violet-500" />
                                        <span className="text-xs font-bold uppercase tracking-wider">{t("public.support.writeResponse")}</span>
                                    </div>
                                    
                                    <textarea
                                        rows={4}
                                        value={reply}
                                        onChange={(e) => setReply(e.target.value)}
                                        className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm outline-none transition-all placeholder:text-zinc-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10 dark:border-zinc-800 dark:bg-black/50 dark:focus:bg-black"
                                        placeholder={t("public.support.replyPlaceholder") || "Type your reply here..."}
                                    />

                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                                            <CornerDownRight className="h-3 w-3" />
                                            <span>Markdown supported</span>
                                        </div>
                                        <Button
                                            onClick={sendReply}
                                            disabled={sending || !reply.trim()}
                                            className="h-10 rounded-xl bg-zinc-900 px-6 font-bold text-white shadow-lg shadow-zinc-900/20 hover:bg-zinc-800 hover:scale-105 disabled:opacity-50 dark:bg-white dark:text-black"
                                        >
                                            {sending ? (
                                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("public.support.posting")}</>
                                            ) : (
                                                <><Send className="mr-2 h-4 w-4" /> {t("public.support.sendMessage")}</>
                                            )}
                                        </Button>
                                    </div>
                                </BentoCard>
                            </motion.div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}