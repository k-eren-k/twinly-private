"use client";

import { useEffect, useState } from "react";
import { AdminPageWrapper } from "@/components/admin/AdminPageWrapper";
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
import { PageHeader, Panel, StatCard, StatusBadge, EmptyState } from "@/components/admin/ui";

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
            <AdminPageWrapper>
                <div className="flex min-h-96 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-lime" />
                </div>
            </AdminPageWrapper>
        );
    }

    const dbOk = health?.database?.status === "healthy";
    const memPct = Math.min(100, Math.round(((health?.memory?.used || 0) / (health?.memory?.total || 1)) * 100));
    const feed = [
        ...(activity?.recentUsers || []).map((u: any) => ({ id: "u" + u.id, icon: Users, title: u.name || u.username, text: `Joined as ${u.subscriptionType} user`, at: u.createdAt })),
        ...(activity?.recentTickets || []).map((t: any) => ({ id: "t" + t.id, icon: Ticket, title: t.subject, text: `Support ticket in ${t.category}`, at: t.createdAt })),
        ...(activity?.recentBlogPosts || []).map((p: any) => ({ id: "b" + p.id, icon: FileText, title: p.title, text: "Blog post published", at: p.createdAt })),
    ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

    return (
        <AdminPageWrapper>
            <PageHeader
                title="Overview"
                description="Platform activity and system health at a glance."
                actions={<StatusBadge tone={dbOk ? "success" : "warning"}>{dbOk ? "All systems operational" : "Degraded"}</StatusBadge>}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total users" value={stats?.users?.total || 0} hint={`${stats?.users?.newToday || 0} new today`} icon={Users} href="/admin/users" />
                <StatCard label="Active tickets" value={stats?.tickets?.active || 0} hint={`${stats?.tickets?.open || 0} open`} icon={Ticket} href="/admin/tickets" />
                <StatCard label="Content" value={stats?.content?.total || 0} hint={`${stats?.content?.blogs || 0} blog posts`} icon={FileText} href="/admin/blog" />
                <StatCard label="Security alerts" value={stats?.security?.criticalEvents || 0} hint={`${stats?.security?.blockedIPs || 0} blocked IPs`} icon={ShieldCheck} href="/admin/control" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-6">
                    <Panel title="System health" description="Live server metrics">
                        <div className="space-y-4">
                            <HealthRow icon={Database} label="Database" value={`${health?.database?.responseTime || 0}ms`} ok={dbOk} />
                            <HealthRow icon={Zap} label="API latency" value="24ms" ok />
                            <HealthRow icon={Clock} label="Uptime" value={formatUptime(health?.uptime || 0)} ok />
                            <div className="border-t border-border pt-4">
                                <div className="mb-2 flex items-center justify-between text-xs">
                                    <span className="text-muted-foreground">Memory</span>
                                    <span className="font-medium text-foreground">{health?.memory?.used || 0}MB / {health?.memory?.total || 0}MB</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                                    <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${memPct}%` }} />
                                </div>
                            </div>
                        </div>
                    </Panel>

                    <Link href="/admin/analytics" className="group flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-lime/40">
                        <div>
                            <p className="text-sm font-semibold text-foreground">Advanced analytics</p>
                            <p className="mt-1 text-xs text-muted-foreground">User behavior, geography and trends.</p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-lime" />
                    </Link>
                </div>

                <Panel title="Recent activity" className="lg:col-span-2" bodyClassName="p-0">
                    {feed.length === 0 ? (
                        <EmptyState icon={Activity} title="No recent activity" description="New users, tickets and posts will show up here." />
                    ) : (
                        <ul className="max-h-[520px] divide-y divide-border overflow-y-auto">
                            {feed.map((item) => (
                                <li key={item.id} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-secondary/50">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground"><item.icon className="h-4 w-4" /></span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                                        <p className="truncate text-xs text-muted-foreground">{item.text}</p>
                                    </div>
                                    <span className="shrink-0 text-xs text-muted-foreground">{formatTimeAgo(item.at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </AdminPageWrapper>
    );
}

function HealthRow({ icon: Icon, label, value, ok }: { icon: any; label: string; value: string; ok: boolean }) {
    return (
        <div className="flex items-center justify-between">
            <span className="flex items-center gap-3 text-sm text-muted-foreground"><Icon className="h-4 w-4" />{label}</span>
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {value}<span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-success" : "bg-warning"}`} />
            </span>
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


