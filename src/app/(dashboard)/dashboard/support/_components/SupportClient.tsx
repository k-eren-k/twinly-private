"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { getMyTickets } from "@/app/actions/support";
import { SupportHeader } from "./SupportHeader";
import { SupportStats } from "./SupportStats";
import { TicketList } from "./TicketList";
import { CreateTicketForm } from "./CreateTicketForm";
import { HelpSidebar } from "./HelpSidebar";

export function SupportClient() {
    const [showForm, setShowForm] = useState(false);
    const [tickets, setTickets] = useState<any[]>([]);
    const [ticketsLoading, setTicketsLoading] = useState(true);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const result = await getMyTickets();
            if (result.success && result.data) setTickets(result.data);
        } catch (error) {
            console.error("Error fetching tickets:", error);
        } finally {
            setTicketsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-20 text-zinc-900 dark:bg-background dark:text-zinc-100">
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[-10%] left-[-10%] z-0 h-[600px] w-[600px] rounded-full bg-violet-500/10 blur-[120px]" />
            <div className="fixed bottom-[-10%] right-[-10%] z-0 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
                <SupportHeader showForm={showForm} setShowForm={setShowForm} />

                {!showForm && <SupportStats tickets={tickets} />}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <AnimatePresence mode="wait">
                            {showForm ? (
                                <CreateTicketForm setShowForm={setShowForm} onTicketCreated={fetchTickets} />
                            ) : (
                                <TicketList tickets={tickets} loading={ticketsLoading} />
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="lg:col-span-1">
                        <HelpSidebar />
                    </div>
                </div>
            </div>
        </div>
    );
}

