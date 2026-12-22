"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    Ticket,
    Users,
    HelpCircle,
    ArrowLeft,
    Send,
    Share2,
    CheckCircle,
    Clock,
    AlertCircle,
    Sparkles
} from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useLanguage } from "@/components/LanguageProvider";

interface Message {
    id: string;
    content: string;
    isAdmin: boolean;
    senderName: string;
    createdAt: string;
}

interface TicketData {
    id: string;
    subject: string;
    status: string;
    category: string;
    priority: string;
    createdAt: string;
    resolvedAt?: string;
    user?: { id: string; name: string; email: string };
    guestName?: string;
    guestEmail?: string;
    messages: Message[];
}

const statusColors: Record<string, string> = {
    open: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    closed: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
};

export default function AdminTicketDetailPage({ params }: { params: Promise<{ ticketId: string }> }) {
    const { t, language } = useLanguage();
    const { ticketId } = use(params);
    const [ticket, setTicket] = useState<TicketData | null>(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState("");
    const [sending, setSending] = useState(false);
    const [sharing, setSharing] = useState(false);

    const getStatusText = (status: string) => {
        if (language === "tr") {
            const map: Record<string, string> = {
                open: "Açık",
                pending: "Beklemede",
                resolved: "Çözüldü",
                closed: "Kapatıldı",
            };
            return map[status.toLowerCase()] || status;
        }
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    useEffect(() => {
        fetchTicket();
    }, [ticketId]);

    const fetchTicket = async () => {
        try {
            const response = await fetch(`/api/tickets/${ticketId}`);
            const data = await response.json();
            setTicket(data.ticket);
        } catch (error) {
            console.error("Error fetching ticket:", error);
        } finally {
            setLoading(false);
        }
    };

    const sendReply = async () => {
        if (!reply.trim()) return;
        setSending(true);

        try {
            await fetch(`/api/tickets/${ticketId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: reply,
                    isAdmin: true,
                    senderName: "Support Team"
                })
            });
            setReply("");
            fetchTicket();
        } catch (error) {
            console.error("Error sending reply:", error);
        } finally {
            setSending(false);
        }
    };

    const updateStatus = async (status: string) => {
        try {
            await fetch(`/api/tickets/${ticketId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            });
            fetchTicket();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const shareToFaq = async () => {
        setSharing(true);
        try {
            const response = await fetch(`/api/tickets/${ticketId}/share`, {
                method: "POST"
            });
            if (response.ok) {
                alert("FAQ created successfully!");
                fetchTicket();
            } else {
                const data = await response.json();
                alert(data.error || "Failed to create FAQ");
            }
        } catch (error) {
            console.error("Error sharing to FAQ:", error);
        } finally {
            setSharing(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
            {/* Sidebar */}
            <AdminSidebar />

            {/* Main Content */}
            <main className="flex-1 p-8">
                <Link href="/admin/tickets" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Tickets
                </Link>

                {loading ? (
                    <div className="p-8 text-center text-zinc-500">Loading...</div>
                ) : !ticket ? (
                    <div className="p-8 text-center text-zinc-500">Ticket not found</div>
                ) : (
                    <div className="grid grid-cols-3 gap-6">
                        {/* Main Content - Messages */}
                        <div className="col-span-2 space-y-6">
                            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                                <div className="p-5 border-b border-zinc-200 dark:border-zinc-800">
                                    <h1 className="text-xl font-bold">{ticket.subject}</h1>
                                    <p className="text-sm text-zinc-500">
                                        From: {ticket.user?.name || ticket.guestName} ({ticket.user?.email || ticket.guestEmail})
                                    </p>
                                </div>

                                {/* Messages */}
                                <div className="p-5 max-h-[400px] overflow-y-auto space-y-4">
                                    {ticket.messages.map(message => (
                                        <div
                                            key={message.id}
                                            className={`flex ${message.isAdmin ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`max-w-[80%] p-4 rounded-2xl ${message.isAdmin
                                                ? "bg-indigo-600 text-white"
                                                : "bg-zinc-100 dark:bg-zinc-800"
                                                }`}>
                                                <p className="text-sm">{message.content}</p>
                                                <p className={`text-xs mt-2 ${message.isAdmin ? "text-indigo-200" : "text-zinc-500"}`}>
                                                    {message.senderName} • {new Date(message.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Reply Box */}
                                {ticket.status !== "closed" && (
                                    <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                                        <div className="flex gap-3">
                                            <input
                                                type="text"
                                                value={reply}
                                                onChange={(e) => setReply(e.target.value)}
                                                placeholder="Type your reply..."
                                                className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                                onKeyDown={(e) => e.key === "Enter" && sendReply()}
                                            />
                                            <button
                                                onClick={sendReply}
                                                disabled={sending || !reply.trim()}
                                                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-[#0B0B0C] font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                            >
                                                <Send className="w-4 h-4" />
                                                {sending ? "Sending..." : "Send"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar - Details */}
                        <div className="space-y-4">
                            {/* Status Card */}
                            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5">
                                <h3 className="font-semibold mb-4">Ticket Details</h3>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-zinc-500">Status</span>
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                                            {getStatusText(ticket.status)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-zinc-500">Category</span>
                                        <span className="text-sm capitalize">{ticket.category}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-zinc-500">Priority</span>
                                        <span className="text-sm capitalize">{ticket.priority}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-zinc-500">Created</span>
                                        <span className="text-sm">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5">
                                <h3 className="font-semibold mb-4">Actions</h3>

                                <div className="space-y-2">
                                    {ticket.status === "open" && (
                                        <button
                                            onClick={() => updateStatus("pending")}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
                                        >
                                            <Clock className="w-4 h-4" />
                                            Mark as Pending
                                        </button>
                                    )}

                                    {(ticket.status === "open" || ticket.status === "pending") && (
                                        <button
                                            onClick={() => updateStatus("resolved")}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-medium hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            Mark as Resolved
                                        </button>
                                    )}

                                    {ticket.status === "resolved" && (
                                        <button
                                            onClick={shareToFaq}
                                            disabled={sharing}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-[#0B0B0C] font-medium hover:opacity-90 disabled:opacity-50 transition-all"
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            {sharing ? "Creating FAQ..." : "Share to FAQ"}
                                        </button>
                                    )}

                                    {ticket.status === "closed" && (
                                        <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                                            <AlertCircle className="w-4 h-4" />
                                            Ticket Closed
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
