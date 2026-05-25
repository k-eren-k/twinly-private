"use client";

import { useEffect, useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { 
    getAdminDashboardStats, 
    getAdminRecentActivity, 
    getAdminSystemHealth 
} from "@/app/actions/admin-dashboard";
import { 
    Users, 
    Ticket, 
    FileText, 
    ShieldCheck, 
    Activity, 
    Clock, 
    ArrowUpRight, 
    Search,
    Database,
    Zap,
    LayoutDashboard
} from "lucide-react";
import Link from "next/link";

export function AdminDashboardClient() {
    const [stats, setStats] = useState<any>(null);
    const [activity, setActivity] = useState<any>(null);
    const [health, setHealth] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const [s, a, h] = await Promise.all([
                    getAdminDashboardStats(),
                    getAdminRecentActivity(),
                    getAdminSystemHealth()
                ]);
                setStats(s);
                setActivity(a);
                setHealth(h);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <p className="text-zinc-500 text-sm font-medium animate-pulse">Loading overview...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-400 font-sans flex">
            <AdminSidebar />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Header */}
                <header className="h-16 border-b border-zinc-800/60 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-40">
                    <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                            <LayoutDashboard className="w-4 h-4" />
                        </div>
                        <h1 className="text-sm font-bold text-white tracking-tight uppercase">System Overview</h1>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Systems Nominal</span>
                        </div>
                        <div className="h-8 w-px bg-zinc-800/60 mx-2"></div>
                        <button className="p-2 text-zinc-500 hover:text-white transition-colors">
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
                    {/* Welcome Section */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-white tracking-tight">Dashboard</h2>
                            <p className="text-zinc-500 text-sm mt-1 font-medium">Welcome back, Administrator. Here's what's happening today.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                                <span className="text-xs font-bold text-zinc-300">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            title="Total Users" 
                            value={stats?.users?.total || 0} 
                            subValue={`${stats?.users?.newToday || 0} new today`}
                            icon={Users} 
                            color="blue"
                            href="/admin/users"
                        />
                        <StatCard 
                            title="Active Tickets" 
                            value={stats?.tickets?.active || 0} 
                            subValue={`${stats?.tickets?.open || 0} open tickets`}
                            icon={Ticket} 
                            color="amber"
                            href="/admin/tickets"
                        />
                        <StatCard 
                            title="Content Pieces" 
                            value={stats?.content?.total || 0} 
                            subValue={`${stats?.content?.blogs || 0} blog posts`}
                            icon={FileText} 
                            color="purple"
                            href="/admin/blog"
                        />
                        <StatCard 
                            title="Security Alerts" 
                            value={stats?.security?.criticalEvents || 0} 
                            subValue={`${stats?.security?.blockedIPs || 0} blocked IPs`}
                            icon={ShieldCheck} 
                            color="rose"
                            href="/admin/control"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* System Health */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-zinc-950 border border-zinc-800/60 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Activity className="w-32 h-32 text-white" />
                                </div>
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-yellow-500" /> System Vitality
                                </h3>
                                
                                <div className="space-y-6">
                                    <HealthItem 
                                        label="Database Status" 
                                        status={health?.database?.status === 'healthy' ? 'operational' : 'degraded'} 
                                        value={`${health?.database?.responseTime || 0}ms`}
                                        icon={Database}
                                    />
                                    <HealthItem 
                                        label="API Latency" 
                                        status="operational" 
                                        value="24ms"
                                        icon={Activity}
                                    />
                                    <HealthItem 
                                        label="Server Uptime" 
                                        status="operational" 
                                        value={formatUptime(health?.uptime || 0)}
                                        icon={Clock}
                                    />
                                    <div className="pt-4 border-t border-zinc-800/60">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Memory Usage</span>
                                            <span className="text-xs font-bold text-white">{health?.memory?.used || 0}MB / {health?.memory?.total || 0}MB</span>
                                        </div>
                                        <div className="h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                                            <div 
                                                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-1000" 
                                                style={{ width: `${((health?.memory?.used || 0) / (health?.memory?.total || 1)) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Link href="/admin/analytics" className="block p-6 bg-blue-600 rounded-3xl group relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-900/20">
                                <div className="absolute top-0 right-0 p-4 opacity-20 -mr-4 -mt-4 group-hover:scale-110 transition-transform">
                                    <ArrowUpRight className="w-24 h-24 text-white" />
                                </div>
                                <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-1">Deep Dive</p>
                                <h3 className="text-xl font-bold text-white">Advanced Analytics</h3>
                                <p className="text-blue-200/70 text-xs mt-2 font-medium">Explore detailed user behavior, geographic data, and performance trends.</p>
                            </Link>
                        </div>

                        {/* Recent Activity */}
                        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
                            <div className="p-6 border-b border-zinc-800/60 flex items-center justify-between">
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-blue-500" /> Recent Pulse
                                </h3>
                                <button className="text-[10px] font-bold text-zinc-500 hover:text-white uppercase tracking-widest transition-colors">View All</button>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                <div className="divide-y divide-zinc-800/60">
                                    {activity?.recentUsers?.map((user: any) => (
                                        <ActivityRow 
                                            key={user.id}
                                            icon={Users}
                                            color="blue"
                                            title={user.name || user.username}
                                            description={`Joined as ${user.subscriptionType} user`}
                                            time={formatTimeAgo(user.createdAt)}
                                        />
                                    ))}
                                    {activity?.recentTickets?.map((ticket: any) => (
                                        <ActivityRow 
                                            key={ticket.id}
                                            icon={Ticket}
                                            color="amber"
                                            title={ticket.subject}
                                            description={`Support ticket in ${ticket.category}`}
                                            time={formatTimeAgo(ticket.createdAt)}
                                        />
                                    ))}
                                    {activity?.recentBlogPosts?.map((post: any) => (
                                        <ActivityRow 
                                            key={post.id}
                                            icon={FileText}
                                            color="purple"
                                            title={post.title}
                                            description="New blog post published"
                                            time={formatTimeAgo(post.createdAt)}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StatCard({ title, value, subValue, icon: Icon, color, href }: any) {
    const colorClasses: any = {
        blue: "text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-blue-900/10",
        amber: "text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-amber-900/10",
        purple: "text-purple-500 bg-purple-500/10 border-purple-500/20 shadow-purple-900/10",
        rose: "text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-rose-900/10",
    };

    return (
        <Link href={href} className="bg-zinc-950 border border-zinc-800/60 p-6 rounded-3xl hover:bg-zinc-900 transition-all group shadow-xl">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${colorClasses[color]} border`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-zinc-500 uppercase tracking-widest group-hover:text-white transition-colors">
                    Manage <ArrowUpRight className="w-3 h-3" />
                </div>
            </div>
            <div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{title}</p>
                <div className="flex items-baseline gap-2 mt-1">
                    <h4 className="text-3xl font-black text-white tracking-tighter">{value}</h4>
                    {subValue && <span className="text-[10px] font-bold text-zinc-600 truncate">{subValue}</span>}
                </div>
            </div>
        </Link>
    );
}

function HealthItem({ label, status, value, icon: Icon }: any) {
    return (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/30 border border-zinc-800/50">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-zinc-500" />
                </div>
                <span className="text-xs font-bold text-zinc-300 uppercase tracking-tight">{label}</span>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-xs font-black text-white">{value}</span>
                <span className={`text-[9px] font-bold uppercase tracking-widest ${status === 'operational' ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {status}
                </span>
            </div>
        </div>
    );
}

function ActivityRow({ icon: Icon, color, title, description, time }: any) {
    const colorClasses: any = {
        blue: "text-blue-500 bg-blue-500/10",
        amber: "text-amber-500 bg-amber-500/10",
        purple: "text-purple-500 bg-purple-500/10",
    };

    return (
        <div className="p-4 flex items-center gap-4 hover:bg-zinc-900/50 transition-colors group">
            <div className={`w-10 h-10 rounded-xl ${colorClasses[color]} flex items-center justify-center shrink-0 border border-white/5`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-zinc-200 truncate group-hover:text-white transition-colors">{title}</p>
                <p className="text-xs text-zinc-500 font-medium truncate">{description}</p>
            </div>
            <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest shrink-0">
                {time}
            </div>
        </div>
    );
}

function formatUptime(seconds: number) {
    if (!seconds) return "N/A";
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
}

function formatTimeAgo(date: string) {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    return `${diffDay}d ago`;
}


