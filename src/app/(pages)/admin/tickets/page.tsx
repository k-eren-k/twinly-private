"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Search, Filter, ExternalLink, MessageSquare } from "lucide-react";

interface TicketData {
    id: string;
    subject: string;
    status: string;
    category: string;
    priority: string;
    createdAt: string;
    user?: { name: string; email: string };
    guestName?: string;
    guestEmail?: string;
    _count: { messages: number };
}

export default function AdminTicketsPage() {
    const [tickets, setTickets] = useState<TicketData[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchTickets();
    }, [statusFilter]);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const url = statusFilter === "all"
                ? "/api/tickets?isAdmin=true"
                : `/api/tickets?isAdmin=true&status=${statusFilter}`;
            const response = await fetch(url);
            const data = await response.json();
            setTickets(data.tickets || []);
        } catch (error) {
            console.error("Error fetching tickets:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            ticket.subject.toLowerCase().includes(query) ||
            ticket.user?.email?.toLowerCase().includes(query) ||
            ticket.guestEmail?.toLowerCase().includes(query)
        );
    });

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            open: "bg-blue-500/10 text-blue-400 border-blue-500/20",
            pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
            resolved: "bg-green-500/10 text-green-400 border-green-500/20",
            closed: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
        };
        return styles[status] || styles.closed;
    };

    const getPriorityDot = (priority: string) => {
        const colors: Record<string, string> = {
            low: "bg-zinc-400",
            normal: "bg-blue-400",
            high: "bg-orange-400",
            urgent: "bg-red-400"
        };
        return colors[priority] || colors.normal;
    };

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />

            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Tickets</h1>
                    <span className="text-xs text-zinc-500">{tickets.length} total</span>
                </header>

                <div className="p-6">
                    {/* Filters */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="relative flex-1 max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Search tickets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-9 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700"
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="pending">Pending</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>

                    {/* Tickets Table */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">
                                No tickets found
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-zinc-800">
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Subject</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">User</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Status</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Priority</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Date</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3 w-10"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {filteredTickets.map(ticket => (
                                        <tr key={ticket.id} className="hover:bg-zinc-800/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-white">{ticket.subject}</span>
                                                    {ticket._count.messages > 0 && (
                                                        <span className="flex items-center gap-1 text-xs text-zinc-500">
                                                            <MessageSquare className="w-3 h-3" />
                                                            {ticket._count.messages}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm text-white">{ticket.user?.name || ticket.guestName || "Guest"}</p>
                                                    <p className="text-xs text-zinc-500">{ticket.user?.email || ticket.guestEmail}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs border ${getStatusBadge(ticket.status)}`}>
                                                    {ticket.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2 h-2 rounded-full ${getPriorityDot(ticket.priority)}`}></span>
                                                    <span className="text-sm text-zinc-400 capitalize">{ticket.priority}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-zinc-500">
                                                {new Date(ticket.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={`/admin/tickets/${ticket.id}`}
                                                    className="text-zinc-400 hover:text-white transition-colors"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </Link>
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

