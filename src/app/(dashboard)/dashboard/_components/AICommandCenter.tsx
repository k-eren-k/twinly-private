"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
    Command, Send, Loader2, Zap, BrainCircuit, CheckCircle2, XCircle,
    Database, UserCog, Calendar, BarChart3, MessageCircle, Search,
    History, ChevronRight, TrendingUp, User, Trash2, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { executeAICommand, getAIUsage, getAIHistory, clearAIHistory } from "@/app/actions/ai-command";
import { getProfile } from "@/app/actions/dashboard";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/* ─── Types ─────────────────────────────────────────────── */
interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    action?: string;
    success?: boolean;
    timestamp: Date;
    processingTime?: number;
}

interface UserProfile {
    avatarUrl?: string | null;
    name?: string | null;
}

/* ─── Config ─────────────────────────────────────────────── */
const actionIcons: Record<string, React.ReactNode> = {
    manage_knowledge: <Database className="w-3.5 h-3.5" />,
    manage_profile: <UserCog className="w-3.5 h-3.5" />,
    manage_appointments: <Calendar className="w-3.5 h-3.5" />,
    report_analytics: <TrendingUp className="w-3.5 h-3.5" />,
    search_knowledge: <Search className="w-3.5 h-3.5" />,
    chat_response: <MessageCircle className="w-3.5 h-3.5" />,
};

const actionColors: Record<string, string> = {
    manage_knowledge: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    manage_profile: "bg-violet-500/15 text-violet-400 border-violet-500/20",
    manage_appointments: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    report_analytics: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    search_knowledge: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
    chat_response: "bg-zinc-500/15 text-zinc-400 border-zinc-500/20",
};

const actionLabels: Record<string, string> = {
    manage_knowledge: "aiCommand.actions.manage_knowledge",
    manage_profile: "aiCommand.actions.manage_profile",
    manage_appointments: "aiCommand.actions.manage_appointments",
    report_analytics: "aiCommand.actions.report_analytics",
    search_knowledge: "aiCommand.actions.search_knowledge",
    chat_response: "aiCommand.actions.chat_response",
};

const quickCommands = [
    { text: "aiCommand.suggestions.add_knowledge", icon: <Database className="w-3.5 h-3.5" />, color: "hover:border-blue-500/30 hover:bg-blue-500/5 hover:text-blue-400" },
    { text: "aiCommand.suggestions.update_profile", icon: <UserCog className="w-3.5 h-3.5" />, color: "hover:border-violet-500/30 hover:bg-violet-500/5 hover:text-violet-400" },
    { text: "aiCommand.suggestions.analyze_appointments", icon: <Calendar className="w-3.5 h-3.5" />, color: "hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-400" },
    { text: "aiCommand.suggestions.traffic_summary", icon: <BarChart3 className="w-3.5 h-3.5" />, color: "hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-400" },
];

/* ─── Component ─────────────────────────────────────────── */
export function AICommandCenter() {
    const { t } = useLanguage();
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [usage, setUsage] = useState<{ used: number; limit: number; type: string } | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);

    const inputRef = useRef<HTMLInputElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    /* ─── Init ─── */
    useEffect(() => {
        loadUsage();
        loadProfile();
        loadHistory();
        const saved = localStorage.getItem("ai-command-history");
        if (saved) {
            try { setCommandHistory(JSON.parse(saved).slice(0, 10)); } catch { }
        }
    }, []);

    async function loadHistory() {
        try {
            const history = await getAIHistory();
            if (history.length > 0) {
                setMessages(history.map(m => ({ ...m, timestamp: new Date(m.timestamp) })));
                setIsExpanded(true);
            }
        } catch (error) {
            console.error("Failed to load AI history:", error);
        }
    }

    /* ─── Auto-scroll ─── */
    useEffect(() => {
        if (isExpanded && chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages, loading, isExpanded]);

    /* ─── Keyboard shortcuts ─── */
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    async function loadProfile() {
        const data = await getProfile();
        setProfile(data as UserProfile);
    }

    async function loadUsage() {
        const data = await getAIUsage();
        setUsage(data);
    }

    /* ─── FIX: Filtered history — max 5 items, match against input ─── */
    const filteredHistory = input.trim()
        ? commandHistory.filter(c => c.toLowerCase().includes(input.toLowerCase())).slice(0, 5)
        : commandHistory.slice(0, 5);

    /* ─── Submit ─── */
    const handleSubmit = useCallback(async (commandText?: string) => {
        const text = (commandText ?? input).trim();
        if (!text || loading) return;

        // FIX 1: Close dropdown immediately on any submit
        setShowHistory(false);

        const newHistory = [text, ...commandHistory.filter(c => c !== text)].slice(0, 10);
        setCommandHistory(newHistory);
        localStorage.setItem("ai-command-history", JSON.stringify(newHistory));

        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: text,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMsg]);

        setInput("");
        setLoading(true);
        setIsExpanded(true);
        setStartTime(Date.now());

        try {
            const res = await executeAICommand(text);
            const elapsed = Date.now() - startTime;

            const assistantMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: res.message,
                action: res.action,
                success: res.success,
                timestamp: new Date(),
                processingTime: elapsed,
            };

            setMessages(prev => [...prev, assistantMsg]);

            loadUsage();
        } catch {
            const errMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: t("aiCommand.error_unexpected") || "Beklenmeyen bir hata oluştu.",
                success: false,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errMsg]);
        } finally {
            setLoading(false);
        }
    }, [input, loading, commandHistory, startTime, t]);

    /* ─── FIX 2: onChange — close if no matches while typing ─── */
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInput(val);

        if (!val.trim()) {
            // Boşsa kapat
            setShowHistory(false);
        } else {
            // Eşleşen var mı?
            const hasMatch = commandHistory.some(c =>
                c.toLowerCase().includes(val.toLowerCase())
            );
            setShowHistory(hasMatch);
        }
    };

    /* ─── FIX 3: Enter → close + submit, Escape → close ─── */
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            setShowHistory(false);
            handleSubmit();
        }
        if (e.key === "Escape") {
            setShowHistory(false);
        }
    };

    const clearChat = async () => {
        if (confirm(t("aiCommand.confirm_clear") || "Tüm sohbet geçmişini silmek istediğinize emin misiniz?")) {
            await clearAIHistory();
            setMessages([]);
            setIsExpanded(false);
        }
    };

    /* ─── Usage ─── */
    const usagePercent = usage
        ? Math.min((usage.used / (usage.limit === Infinity ? usage.used + 100 : usage.limit)) * 100, 100)
        : 0;
    const isUnlimited = usage?.limit === Infinity;
    const usageColor = usagePercent > 80 ? "bg-red-500" : usagePercent > 50 ? "bg-amber-500" : "bg-violet-500";

    const formatTime = (date: Date) =>
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return (
        <div className="rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] shadow-xl dark:shadow-none backdrop-blur-md relative">

            {/* ── Header ── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shadow-inner">
                        {profile?.avatarUrl ? (
                            <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <BrainCircuit className="w-5 h-5 text-violet-500" />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                                {t("aiCommand.title")}
                            </h3>
                            <span className="px-1.5 py-0.5 rounded-md bg-violet-500/10 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-[9px] font-black uppercase tracking-wider">
                                {t("aiCommand.beta")}
                            </span>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            {t("aiCommand.subtitle")}
                            <kbd className="ml-2 px-1.5 py-0.5 rounded text-[9px] bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 text-zinc-400 font-mono hidden lg:inline">
                                ⌘K
                            </kbd>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {usage && (
                        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-white/[0.05] shadow-sm">
                            <Zap className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                            <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter leading-none">{t("aiCommand.credits")}</span>
                                <span className="text-xs font-black text-zinc-900 dark:text-white tabular-nums leading-none">
                                    {isUnlimited ? "∞" : `${usage.used}/${usage.limit}`}
                                </span>
                            </div>
                            {!isUnlimited && (
                                <div className="w-10 h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden ml-1">
                                    <div
                                        className={cn("h-full rounded-full transition-all duration-700", usageColor)}
                                        style={{ width: `${usagePercent}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center gap-1 border-l border-zinc-200 dark:border-white/10 pl-3">
                        {messages.length > 0 && (
                            <button
                                onClick={clearChat}
                                className="p-2 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                                title="Sohbeti temizle"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}

                        {messages.length > 0 && (
                            <button
                                onClick={() => setIsExpanded(v => !v)}
                                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 transition-all"
                            >
                                <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isExpanded ? "rotate-0" : "rotate-180")} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Chat Area ── */}
            <AnimatePresence initial={false}>
                {isExpanded && messages.length > 0 && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                    >
                        <div
                            ref={chatContainerRef}
                            className="px-6 max-h-[400px] overflow-y-auto space-y-4 pb-4 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800 scrollbar-track-transparent"
                        >
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
                                >
                                    <div className={cn(
                                        "w-7 h-7 rounded-xl shrink-0 flex items-center justify-center border overflow-hidden",
                                        msg.role === "user"
                                            ? "bg-violet-500/10 border-violet-500/20"
                                            : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-white/[0.08]"
                                    )}>
                                        {msg.role === "user" ? (
                                            profile?.avatarUrl
                                                ? <img src={profile.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                : <User className="w-3.5 h-3.5 text-violet-500" />
                                        ) : (
                                            <BrainCircuit className="w-3.5 h-3.5 text-violet-400" />
                                        )}
                                    </div>

                                    <div className={cn("flex-1", msg.role === "user" ? "flex flex-col items-end" : "min-w-0")}>
                                        {msg.role === "assistant" && msg.action && (
                                            <div className={cn(
                                                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-[10px] font-medium mb-1.5",
                                                actionColors[msg.action] || "bg-zinc-500/15 text-zinc-400 border-zinc-500/20"
                                            )}>
                                                {actionIcons[msg.action]}
                                                {t(actionLabels[msg.action] || "") || msg.action}
                                            </div>
                                        )}

                                        <div className={cn(
                                            "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                                            msg.role === "user"
                                                ? "bg-violet-500 text-white rounded-tr-sm max-w-[85%]"
                                                : msg.success === false
                                                    ? "bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-tl-sm w-full"
                                                    : "bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-white/[0.06] text-zinc-800 dark:text-zinc-200 rounded-tl-sm w-full"
                                        )}>
                                            {msg.role === "assistant" ? (
                                                <div className={cn(
                                                    "prose dark:prose-invert prose-sm max-w-none break-words",
                                                    "prose-headings:font-semibold prose-headings:text-zinc-900 dark:prose-headings:text-white prose-headings:mb-2 prose-headings:mt-1",
                                                    "prose-p:text-zinc-700 dark:prose-p:text-zinc-300 prose-p:leading-relaxed prose-p:mb-2 prose-p:last:mb-0",
                                                    "prose-strong:text-violet-600 dark:prose-strong:text-violet-400",
                                                    "prose-em:text-amber-600 dark:prose-em:text-amber-400",
                                                    "prose-ul:my-2 prose-ul:pl-4 prose-li:my-0.5 prose-li:marker:text-violet-400",
                                                    "prose-code:text-amber-600 dark:prose-code:text-amber-300 prose-code:bg-zinc-200/50 dark:prose-code:bg-zinc-700/50 prose-code:px-1 prose-code:rounded prose-code:text-xs",
                                                    "prose-blockquote:border-l-violet-500 prose-blockquote:bg-violet-50/50 dark:prose-blockquote:bg-violet-500/5 prose-blockquote:py-1 prose-blockquote:italic",
                                                    "prose-table:w-full prose-table:my-4 prose-th:bg-zinc-200/50 dark:prose-th:bg-zinc-800/50 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-td:px-3 prose-td:py-2 prose-td:border-b prose-td:border-zinc-200 dark:prose-td:border-white/5",
                                                    msg.success === false && "prose-p:text-red-600 dark:prose-p:text-red-400"
                                                )}>
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content || "..."}</ReactMarkdown>
                                                </div>
                                            ) : (
                                                <span className="break-words">{msg.content}</span>
                                            )}
                                        </div>

                                        <div className={cn(
                                            "flex items-center gap-2 mt-1 text-[10px] text-zinc-400",
                                            msg.role === "user" ? "justify-end pr-1" : "justify-start pl-1"
                                        )}>
                                            <span>{formatTime(msg.timestamp)}</span>
                                            {msg.processingTime && (
                                                <span className="opacity-60">· {(msg.processingTime / 1000).toFixed(1)}s</span>
                                            )}
                                            {msg.role === "assistant" && (
                                                msg.success === false
                                                    ? <XCircle className="w-3 h-3 text-red-400" />
                                                    : <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex gap-3"
                                >
                                    <div className="w-7 h-7 rounded-xl shrink-0 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center">
                                        <BrainCircuit className="w-3.5 h-3.5 text-violet-400" />
                                    </div>
                                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-white/[0.06] flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce [animation-delay:0ms]" />
                                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce [animation-delay:150ms]" />
                                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce [animation-delay:300ms]" />
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {isExpanded && messages.length > 0 && (
                <div className="mx-6 h-px bg-zinc-200 dark:bg-white/[0.06]" />
            )}

            {/* ── Input + Quick Actions ── */}
            <div className="p-6 pt-4 space-y-3">
                <div className="relative">
                    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="flex gap-2">
                        <div className="relative flex-1">
                            <Command className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <Input
                                ref={inputRef}
                                value={input}
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                                onFocus={() => {
                                    // Sadece input boşken ve history varsa aç
                                    if (commandHistory.length > 0 && !input.trim()) {
                                        setShowHistory(true);
                                    }
                                }}
                                onBlur={() => setTimeout(() => setShowHistory(false), 150)}
                                placeholder={t("aiCommand.placeholder")}
                                className="w-full h-11 pl-10 pr-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60 border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50 text-sm"
                                disabled={loading}
                                autoComplete="off"
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="h-11 px-4 rounded-2xl bg-violet-500 hover:bg-violet-600 text-[#0B0B0C] font-medium disabled:opacity-40 gap-1.5 shrink-0"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline text-sm">{t("aiCommand.send") || "Gönder"}</span>
                                </>
                            )}
                        </Button>
                    </form>

                    {/* ── History Dropdown — max 5, filtered, closes correctly ── */}
                    <AnimatePresence>
                        {showHistory && filteredHistory.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                                transition={{ duration: 0.15 }}
                                className="absolute bottom-[calc(100%+10px)] left-0 right-16 p-1.5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-white/[0.08] shadow-xl z-50"
                            >
                                <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                                    <History className="w-3 h-3" />
                                    {t("aiCommand.history") || "Geçmiş"}
                                </div>
                                {filteredHistory.map((cmd, i) => (
                                    <button
                                        key={i}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => {
                                            setInput(cmd);
                                            setShowHistory(false);
                                            inputRef.current?.focus();
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-left text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
                                    >
                                        <ChevronRight className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                                        <span className="truncate">{cmd}</span>
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Quick Commands */}
                <div className="flex flex-wrap gap-1.5">
                    {quickCommands.map((cmd, i) => (
                        <button
                            key={i}
                            onClick={() => handleSubmit(t(cmd.text))}
                            disabled={loading}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl",
                                "bg-white dark:bg-zinc-800/40 border border-zinc-200 dark:border-white/[0.06]",
                                "text-xs text-zinc-500 dark:text-zinc-400",
                                "transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
                                cmd.color
                            )}
                        >
                            {cmd.icon}
                            {t(cmd.text)}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}