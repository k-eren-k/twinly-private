import { useState } from "react";
import Link from "next/link";
import { Search, Ticket, Clock, MessageSquare, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";

type TicketStatus = "OPEN" | "PENDING" | "RESOLVED" | "CLOSED";

interface TicketListProps {
    tickets: any[];
    loading: boolean;
}

export function TicketList({ tickets, loading }: TicketListProps) {
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState<TicketStatus | null>(null);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "OPEN": return { color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500", border: "border-emerald-200 dark:border-emerald-900" };
            case "PENDING": return { color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500", border: "border-amber-200 dark:border-amber-900" };
            case "RESOLVED": return { color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500", border: "border-blue-200 dark:border-blue-900" };
            case "CLOSED": return { color: "text-zinc-500 dark:text-zinc-400", bg: "bg-zinc-500", border: "border-zinc-200 dark:border-zinc-800" };
            default: return { color: "text-zinc-500", bg: "bg-zinc-500", border: "border-zinc-200" };
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === null || ticket.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    return (
        <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="sticky top-4 z-20 rounded-full border border-white/20 bg-white/70 p-2 shadow-lg backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/70">
                <div className="flex flex-col gap-2 sm:flex-row items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder={t("public.support.searchTickets") || "Search subject..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-full bg-transparent py-2.5 pl-12 pr-6 text-sm font-medium outline-none placeholder:text-zinc-500"
                        />
                    </div>
                    <div className="flex gap-1 overflow-x-auto p-1 pr-2 w-full sm:w-auto justify-center sm:justify-end">
                        {["OPEN", "RESOLVED"].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(filterStatus === status ? null : status as TicketStatus)}
                                className={cn(
                                    "rounded-full px-4 py-1.5 text-xs font-bold transition-all",
                                    filterStatus === status
                                        ? "bg-zinc-900 text-white shadow-md dark:bg-white dark:text-black"
                                        : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                                )}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="h-24 animate-pulse rounded-[24px] bg-zinc-100 dark:bg-zinc-900" />
                    ))
                ) : filteredTickets.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                        <Ticket className="mb-4 h-12 w-12 text-zinc-300" />
                        <p>No tickets found.</p>
                    </div>
                ) : (
                    filteredTickets.map((ticket, i) => {
                        const statusStyle = getStatusStyle(ticket.status);
                        return (
                            <motion.div
                                key={ticket.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link href={`/dashboard/support/${ticket.id}`} className="group block">
                                    <BentoCard className="flex items-center gap-5 p-5" noHover>
                                        <div className={cn("relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-sm transition-all group-hover:scale-110", statusStyle.bg, "bg-opacity-10", statusStyle.border)}>
                                            <Ticket className={cn("h-6 w-6", statusStyle.color)} />
                                            {ticket.status === 'OPEN' && (
                                                <span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-emerald-500" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={cn("h-2 w-2 rounded-full", statusStyle.bg)} />
                                                <span className={cn("text-[10px] font-black uppercase tracking-wider", statusStyle.color)}>{ticket.status}</span>
                                                <span className="text-zinc-300">•</span>
                                                <span className="text-xs font-medium text-zinc-500">{ticket.category}</span>
                                            </div>
                                            <h4 className="truncate text-lg font-bold text-zinc-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-400 transition-colors">
                                                {ticket.subject}
                                            </h4>
                                            <div className="flex items-center gap-4 mt-1 text-xs text-zinc-400 font-medium">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" /> {new Date(ticket.createdAt).toLocaleDateString()}
                                                </span>
                                                {ticket._count?.messages > 0 && (
                                                    <span className="flex items-center gap-1 text-zinc-500">
                                                        <MessageSquare className="h-3 w-3" /> {ticket._count.messages}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-100 bg-zinc-50 text-zinc-400 transition-all group-hover:border-violet-200 group-hover:bg-violet-50 group-hover:text-violet-600 dark:border-zinc-800 dark:bg-zinc-800 dark:group-hover:bg-violet-900/20">
                                            <ChevronRight className="h-5 w-5" />
                                        </div>
                                    </BentoCard>
                                </Link>
                            </motion.div>
                        )
                    })
                )}
            </div>
        </motion.div>
    );
}

