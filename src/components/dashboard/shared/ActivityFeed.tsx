"use client";

import { useState } from "react";
import { Clock, Edit2, Plus, Trash2, Eye, Calendar } from "lucide-react";

interface Activity {
    id: string;
    type: "create" | "edit" | "delete" | "view";
    title: string;
    timestamp: Date;
    blockType?: string;
}

interface ActivityFeedProps {
    activities: Activity[];
}

const activityIcons = {
    create: Plus,
    edit: Edit2,
    delete: Trash2,
    view: Eye
};

const activityColors = {
    create: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
    edit: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    delete: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    view: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
};

export function ActivityFeed({ activities }: ActivityFeedProps) {
    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <div className="rounded-[28px] bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-zinc-900 dark:text-white">Recent Activity</h3>
                <Clock className="w-4 h-4 text-zinc-400" />
            </div>

            {activities.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-8">No recent activity</p>
            ) : (
                <div className="space-y-3">
                    {activities.slice(0, 5).map((activity) => {
                        const Icon = activityIcons[activity.type];
                        return (
                            <div
                                key={activity.id}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                            >
                                <div className={`p-2 rounded-lg ${activityColors[activity.type]}`}>
                                    <Icon className="w-3.5 h-3.5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{activity.title}</p>
                                    <p className="text-xs text-zinc-500">{formatTime(activity.timestamp)}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

