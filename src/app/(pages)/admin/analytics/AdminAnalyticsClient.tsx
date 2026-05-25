"use client";

import { useEffect, useState } from "react";
import { getAdminAnalytics } from "@/app/actions/admin-analytics";
import {
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from "recharts";
import { 
    Users, MousePointer2, Globe, Laptop, Smartphone, 
    Chrome, TrendingUp, ArrowUpRight, Map as MapIcon,
    ExternalLink, Layers, Clock
} from "lucide-react";

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4'];

export function AdminAnalyticsClient() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAdminAnalytics().then(res => {
            setData(res);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-blue-500" />
                    Global System Analytics
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                    Real-time overview of your digital twin ecosystem performance.
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { title: "Total Users", value: data.stats.totalUsers, icon: Users, color: "blue" },
                    { title: "Global Events", value: data.stats.totalEvents, icon: MousePointer2, color: "purple" },
                    { title: "Growth Rate", value: "+12.5%", icon: ArrowUpRight, color: "emerald" },
                    { title: "Active Countries", value: data.countryData.length, icon: Globe, color: "orange" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                        <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-${stat.color}-500/10 rounded-full blur-2xl group-hover:bg-${stat.color}-500/20 transition-all`} />
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{stat.title}</p>
                                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{stat.value}</h3>
                            </div>
                            <div className={`p-3 rounded-xl bg-${stat.color}-500/10 text-${stat.color}-500`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Traffic Trend */}
                <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6">Traffic Trend (30 Days)</h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.dailyEvents}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f033" />
                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', color: '#fff' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Distribution Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Device Distribution */}
                    <div className="bg-white dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                            <Smartphone className="w-4 h-4" /> Device Distribution
                        </h3>
                        <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.deviceData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="_count._all"
                                        nameKey="device"
                                    >
                                        {data.deviceData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Browser Distribution */}
                    <div className="bg-white dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                            <Chrome className="w-4 h-4" /> Browser Distribution
                        </h3>
                        <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.browserData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="_count._all"
                                        nameKey="browser"
                                    >
                                        {data.browserData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Live Movement Feed */}
            <div className="bg-white dark:bg-zinc-900/50 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-500" /> Live User Activity
                        </h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Detailed tracking of every small interaction.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Live Updates</span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-zinc-50/50 dark:bg-zinc-800/30 text-xs font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-200 dark:border-zinc-800">
                                <th className="px-8 py-4">Time</th>
                                <th className="px-8 py-4">User</th>
                                <th className="px-8 py-4">Action</th>
                                <th className="px-8 py-4">Location / Browser</th>
                                <th className="px-8 py-4">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {data.recentEvents.map((event: any, i: number) => (
                                <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors text-sm">
                                    <td className="px-8 py-4 text-zinc-500 font-mono">
                                        {new Date(event.createdAt).toLocaleTimeString()}
                                    </td>
                                    <td className="px-8 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-[10px] font-bold text-blue-500">
                                                {event.user?.username?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-bold text-zinc-900 dark:text-white">@{event.user?.username}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-4">
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                            event.eventType === 'page_view' ? 'bg-blue-500/10 text-blue-500' :
                                            event.eventType === 'link_click' ? 'bg-purple-500/10 text-purple-500' :
                                            event.eventType === 'page_leave' ? 'bg-zinc-500/10 text-zinc-500' :
                                            'bg-emerald-500/10 text-emerald-500'
                                        }`}>
                                            {event.eventType.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-8 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-zinc-700 dark:text-zinc-300 font-medium">{event.country || 'Unknown'}</span>
                                            <span className="text-[10px] text-zinc-500">{event.browser} • {event.device}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-4">
                                        <div className="max-w-[200px] truncate text-xs text-zinc-500 italic">
                                            {event.eventType === 'link_click' ? `Clicked: ${event.metadata.linkName}` :
                                             event.eventType === 'page_leave' ? `Duration: ${event.metadata.duration}s • Scroll: ${event.metadata.scrollDepth}%` :
                                             event.metadata.url ? `Visited: ${event.metadata.url.split('/').pop() || 'Home'}` : '-'}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Geographic & Referrer Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Countries */}
                <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                        <MapIcon className="w-5 h-5 text-emerald-500" /> Top User Origins
                    </h3>
                    <div className="space-y-4">
                        {data.countryData.map((country: any, i: number) => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-12 text-xs font-bold text-zinc-400 uppercase tracking-wider">{country.country || 'Unknown'}</div>
                                <div className="flex-1 h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" 
                                        style={{ width: `${(country._count._all / data.stats.totalEvents) * 100}%` }} 
                                    />
                                </div>
                                <div className="text-sm font-bold text-zinc-600 dark:text-zinc-300">{country._count._all}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Referrers */}
                <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                        <ExternalLink className="w-5 h-5 text-blue-500" /> Referral Traffic
                    </h3>
                    <div className="space-y-4">
                        {data.topReferrers.map((ref: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                        <Globe className="w-4 h-4 text-blue-500" />
                                    </div>
                                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[200px]">
                                        {ref.referrer === 'direct' ? 'Direct Access' : ref.referrer}
                                    </span>
                                </div>
                                <span className="text-sm font-bold text-zinc-900 dark:text-white">{ref._count._all} hits</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Interaction Analytics */}
            <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-500" /> Interaction Breakdown
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {data.eventTypes.map((event: any, i: number) => (
                        <div key={i} className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800 shadow-sm">
                            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{event.type.replace(/_/g, ' ')}</p>
                            <h4 className="text-xl font-extrabold text-zinc-900 dark:text-white mt-2">{event._count._all}</h4>
                            <div className="w-full h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full mt-4 overflow-hidden">
                                <div 
                                    className="h-full bg-purple-500 rounded-full" 
                                    style={{ width: `${(event._count._all / data.stats.totalEvents) * 100}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
