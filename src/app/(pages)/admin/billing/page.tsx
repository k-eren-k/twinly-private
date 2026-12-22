"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import {
    CreditCard,
    Search,
    Download,
    Filter,
    MoreHorizontal,
    ArrowUpRight,
    DollarSign,
    TrendingUp,
    FileText
} from "lucide-react";

interface Invoice {
    id: string;
    invoiceNumber: string;
    status: string;
    total: number;
    currency: string;
    paidAt: string;
    user: {
        name: string;
        email: string;
        image: string;
    };
    subscription: {
        plan: string;
    };
}

export default function AdminBillingPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        activeSubscriptions: 0,
        mrr: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real implementation, we would fetch this via a server action or API route.
        // For now, let's mock the fetch or implement a simple server action fetch later.
        // We will simulate data loading here for the UI structure.
        async function loadData() {
            try {
                // TODO: Replace with actual fetch
                const res = await fetch("/api/admin/invoices");
                if (res.ok) {
                    const data = await res.json();
                    setInvoices(data.invoices || []);
                    if (data.stats) setStats(data.stats);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount / 100);
    };

    return (
        <div className="min-h-screen bg-background text-zinc-100 flex font-sans">
            <AdminSidebar />

            <main className="flex-1 overflow-y-auto">
                <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">Billing & Invoices</h1>
                        <p className="text-xs text-zinc-500">Manage subscriptions and payments</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-lime-400 text-[#0B0B0C] text-xs font-semibold rounded-lg hover:bg-lime-300 transition-colors">
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto space-y-8">

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { label: "Total Revenue", value: formatCurrency(stats.totalRevenue, "USD"), change: "", icon: DollarSign, color: "text-emerald-400" },
                            { label: "Active Subscriptions", value: stats.activeSubscriptions.toString(), change: "", icon: CreditCard, color: "text-blue-400" },
                            { label: "MRR", value: formatCurrency(stats.mrr, "USD"), change: "", icon: TrendingUp, color: "text-violet-400" },
                        ].map((stat, i) => (
                            <div key={i} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-6 backdrop-blur-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`p-2.5 rounded-lg bg-zinc-800/50 ${stat.color} bg-opacity-10`}>
                                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                                    </div>
                                    {stat.change && (
                                        <div className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full flex items-center gap-1">
                                            <ArrowUpRight className="w-3 h-3" />
                                            {stat.change}
                                        </div>
                                    )}
                                </div>
                                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                                <div className="text-sm text-zinc-500">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Invoices Table */}
                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl overflow-hidden backdrop-blur-sm">
                        <div className="p-4 border-b border-zinc-800/50 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-white">Recent Invoices</h2>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                                    <input
                                        type="text"
                                        placeholder="Search invoices..."
                                        className="bg-zinc-950/50 border border-zinc-800 text-sm rounded-lg pl-9 pr-4 py-2 text-zinc-300 focus:outline-none focus:border-zinc-700 w-64"
                                    />
                                </div>
                                <button className="p-2 border border-zinc-800 rounded-lg hover:bg-zinc-800/50 text-zinc-400 transition-colors">
                                    <Filter className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-zinc-900/60 text-zinc-400 font-medium border-b border-zinc-800/50">
                                    <tr>
                                        <th className="px-6 py-3">Invoice</th>
                                        <th className="px-6 py-3">Customer</th>
                                        <th className="px-6 py-3">Plan</th>
                                        <th className="px-6 py-3">Amount</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/50">
                                    {invoices.length > 0 ? (
                                        invoices.map((invoice) => (
                                            <tr key={invoice.id} className="hover:bg-zinc-800/20 transition-colors">
                                                <td className="px-6 py-4 font-medium text-white">
                                                    {invoice.invoiceNumber}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                                                            {(invoice.user?.name?.[0] || "?").toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="text-zinc-200">{invoice.user?.name || "Unknown"}</div>
                                                            <div className="text-xs text-zinc-500">{invoice.user?.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-md bg-zinc-800 text-xs font-medium text-zinc-300 border border-zinc-700">
                                                        {invoice.subscription?.plan.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-zinc-300">
                                                    {formatCurrency(invoice.total, invoice.currency)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${invoice.status === 'paid'
                                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                        }`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${invoice.status === 'paid' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                                                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-zinc-500">
                                                    {new Date(invoice.paidAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="text-zinc-500 hover:text-white transition-colors">
                                                        <MoreHorizontal className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-12 text-center text-zinc-500">
                                                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                                <p>No invoices found yet.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}
