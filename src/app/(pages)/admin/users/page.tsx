"use client";

import { useState, useEffect } from "react";
import { AdminPageWrapper } from "@/components/admin/AdminPageWrapper";
import {
    Search,
    Shield,
    Crown,
    Ban,
    Trash2,
    MoreHorizontal,
    CheckCircle,
    XCircle,
    RefreshCw,
    User,
    Globe,
    X
} from "lucide-react";
import { toast } from "sonner";
import {
    getUsers,
    banUser,
    unbanUser,
    deleteUser,
    toggleUserAdmin,
    updateUserSubscription,
    getIPBans,
    banIP,
    unbanIP,
    getAdminUserStats,
    updateUserDetails,
    getUserById
} from "@/app/actions/users";
import { Edit2, BarChart3, Info } from "lucide-react";

interface UserData {
    id: string;
    email: string;
    name: string | null;
    username: string;
    isPremium: boolean;
    isAdmin: boolean;
    subscriptionType: string;
    subscriptionEndsAt: Date | null;
    isBanned: boolean;
    banReason: string | null;
    banExpiresAt: Date | null;
    bannedAt: Date | null;
    lastLoginAt: Date | null;
    lastLoginIp: string | null;
    createdAt: Date;
    _count: {
        supportTickets: number;
        forumTopics: number;
        forumReplies: number;
    };
}

interface IPBan {
    id: string;
    ip: string;
    reason: string | null;
    expiresAt: Date | null;
    createdAt: Date;
}

type TabType = "users" | "banned" | "ip-bans";

export default function AdminUsersPage() {
    const [activeTab, setActiveTab] = useState<TabType>("users");
    const [users, setUsers] = useState<UserData[]>([]);
    const [ipBans, setIPBans] = useState<IPBan[]>([]);
    const [userStats, setUserStats] = useState<{ totalUsers: number; premiumUsers: number; bannedUsers: number; admins: number } | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const [showBanModal, setShowBanModal] = useState(false);
    const [showSubModal, setShowSubModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showStatsModal, setShowStatsModal] = useState(false);
    const [showIPModal, setShowIPModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [banForm, setBanForm] = useState({ reason: "", duration: "permanent" });
    const [subForm, setSubForm] = useState({ type: "free", endsAt: "" });
    const [editForm, setEditForm] = useState({ name: "", email: "", username: "", password: "" });
    const [ipForm, setIPForm] = useState({ ip: "", reason: "", duration: "permanent" });

    useEffect(() => {
        getAdminUserStats().then(setUserStats).catch(console.error);
    }, []);

    useEffect(() => {
        loadData();
    }, [activeTab]);

    async function loadData() {
        setLoading(true);
        try {
            if (activeTab === "users") {
                const data = await getUsers({});
                setUsers(data.filter((u: any) => !u.isBanned) as UserData[]);
            } else if (activeTab === "banned") {
                const data = await getUsers({ isBanned: true });
                setUsers(data as UserData[]);
            } else if (activeTab === "ip-bans") {
                const data = await getIPBans();
                setIPBans(data as IPBan[]);
            }
        } catch (error) {
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    }

    async function handleBanUser() {
        if (!selectedUser) return;
        try {
            let expiresAt: Date | null = null;
            if (banForm.duration !== "permanent") {
                expiresAt = new Date(Date.now() + parseInt(banForm.duration) * 60 * 60 * 1000);
            }
            await banUser(selectedUser.id, { reason: banForm.reason, expiresAt });
            toast.success("User banned");
            setShowBanModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleUnbanUser(userId: string) {
        try {
            await unbanUser(userId);
            toast.success("User unbanned");
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleDeleteUser(userId: string) {
        if (!confirm("Delete this user permanently?")) return;
        try {
            await deleteUser(userId);
            toast.success("User deleted");
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleToggleAdmin(userId: string) {
        try {
            await toggleUserAdmin(userId);
            toast.success("Admin status updated");
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleUpdateSub() {
        if (!selectedUser) return;
        try {
            await updateUserSubscription(selectedUser.id, {
                subscriptionType: subForm.type,
                subscriptionEndsAt: subForm.endsAt ? new Date(subForm.endsAt) : null
            });
            toast.success("Subscription updated");
            setShowSubModal(false);
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleUpdateUser() {
        if (!selectedUser) return;
        try {
            await updateUserDetails(selectedUser.id, {
                name: editForm.name,
                email: editForm.email,
                username: editForm.username,
                password: editForm.password || undefined
            });
            toast.success("User updated");
            setShowEditModal(false);
            loadData();
        } catch { toast.error("Failed to update user"); }
    }

    async function handleBanIP() {
        try {
            let expiresAt: Date | null = null;
            if (ipForm.duration !== "permanent") {
                expiresAt = new Date(Date.now() + parseInt(ipForm.duration) * 60 * 60 * 1000);
            }
            await banIP(ipForm.ip, { reason: ipForm.reason, expiresAt });
            toast.success("IP banned");
            setShowIPModal(false);
            setIPForm({ ip: "", reason: "", duration: "permanent" });
            loadData();
        } catch { toast.error("Failed"); }
    }

    async function handleUnbanIP(ip: string) {
        try {
            await unbanIP(ip);
            toast.success("IP unbanned");
            loadData();
        } catch { toast.error("Failed"); }
    }

    const filteredUsers = users.filter(user => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return user.name?.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
    });

    return (
        <AdminPageWrapper>
            <div>
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Users</h1>
                    {userStats && <span className="text-xs text-zinc-500">{userStats.totalUsers} total</span>}
                </header>

                <div className="p-6">
                    {/* Stats */}
                    {userStats && (
                        <div className="grid grid-cols-4 gap-4 mb-6">
                            {[
                                { label: "Total", value: userStats.totalUsers },
                                { label: "Premium", value: userStats.premiumUsers },
                                { label: "Banned", value: userStats.bannedUsers },
                                { label: "Admins", value: userStats.admins }
                            ].map(s => (
                                <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 sm:p-4">
                                    <p className="text-[10px] sm:text-xs text-zinc-400 mb-1">{s.label}</p>
                                    <p className="text-lg sm:text-xl font-semibold text-white">{s.value}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex items-center gap-1 mb-6 border-b border-zinc-800 overflow-x-auto">
                        {[
                            { id: "users", label: "Active" },
                            { id: "banned", label: "Banned" },
                            { id: "ip-bans", label: "IP Bans" }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as TabType)}
                                className={`px-2 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap transition-colors border-b-2 -mb-px ${activeTab === tab.id
                                    ? "text-white border-white"
                                    : "text-zinc-400 border-transparent hover:text-white"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Search & Actions */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mb-4">
                        <div className="relative flex-1 min-w-0 sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                            />
                        </div>
                        <div className="flex gap-2 sm:gap-3">
                            {activeTab === "ip-bans" && (
                                <button
                                    onClick={() => setShowIPModal(true)}
                                    className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-xs sm:text-sm font-medium rounded-md hover:bg-lime-300 transition-colors flex-1 sm:flex-none"
                                >
                                    Ban IP
                                </button>
                            )}
                            <button onClick={loadData} className="h-9 w-9 flex items-center justify-center border border-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors flex-shrink-0">
                                <RefreshCw className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="w-5 h-5 border-2 border-zinc-700 border-t-white rounded-full animate-spin mx-auto"></div>
                            </div>
                        ) : activeTab === "ip-bans" ? (
                            ipBans.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 text-sm">No IP bans</div>
                            ) : (
                                <table className="w-full min-w-max">
                                    <thead>
                                        <tr className="border-b border-zinc-800">
                                            <th className="text-left text-xs font-medium text-zinc-400 px-2 sm:px-4 py-2 sm:py-3">IP</th>
                                            <th className="text-left text-xs font-medium text-zinc-400 px-2 sm:px-4 py-2 sm:py-3">Reason</th>
                                            <th className="text-left text-xs font-medium text-zinc-400 px-2 sm:px-4 py-2 sm:py-3">Expires</th>
                                            <th className="text-left text-xs font-medium text-zinc-400 px-2 sm:px-4 py-2 sm:py-3 w-16"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-800">
                                        {ipBans.map(ban => (
                                            <tr key={ban.id} className="hover:bg-zinc-800/50">
                                                <td className="px-4 py-3 font-mono text-sm text-white">{ban.ip}</td>
                                                <td className="px-4 py-3 text-sm text-zinc-400">{ban.reason || "-"}</td>
                                                <td className="px-4 py-3 text-sm text-zinc-500">{ban.expiresAt ? new Date(ban.expiresAt).toLocaleDateString() : "Permanent"}</td>
                                                <td className="px-4 py-3">
                                                    <button onClick={() => handleUnbanIP(ban.ip)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )
                        ) : filteredUsers.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">No users found</div>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-zinc-800">
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">User</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Plan</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Role</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Joined</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3 w-32"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {filteredUsers.map(user => (
                                        <tr key={user.id} className="hover:bg-zinc-800/50">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-medium text-white">
                                                        {(user.name || user.email)[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-white">{user.name || "No name"}</p>
                                                        <p className="text-xs text-zinc-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-1 rounded ${user.subscriptionType === "pro" ? "bg-yellow-500/10 text-yellow-400" :
                                                    user.subscriptionType === "enterprise" ? "bg-purple-500/10 text-purple-400" :
                                                        "bg-zinc-800 text-zinc-400"
                                                    }`}>{user.subscriptionType}</span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {user.isAdmin ? (
                                                    <span className="text-xs text-blue-400">Admin</span>
                                                ) : (
                                                    <span className="text-xs text-zinc-500">User</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-zinc-500">
                                                {new Date(user.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedUser(user);
                                                            setEditForm({ name: user.name || "", email: user.email, username: user.username, password: "" });
                                                            setShowEditModal(true);
                                                        }}
                                                        className="p-1.5 text-zinc-400 hover:text-blue-400 transition-colors"
                                                        title="Edit Details"
                                                    ><Edit2 className="w-4 h-4" /></button>
                                                    <button
                                                        onClick={() => { setSelectedUser(user); setShowStatsModal(true); }}
                                                        className="p-1.5 text-zinc-400 hover:text-indigo-400 transition-colors"
                                                        title="User Statistics"
                                                    ><BarChart3 className="w-4 h-4" /></button>
                                                    <button
                                                        onClick={() => { setSelectedUser(user); setSubForm({ type: user.subscriptionType, endsAt: "" }); setShowSubModal(true); }}
                                                        className="p-1.5 text-zinc-400 hover:text-yellow-400 transition-colors"
                                                        title="Edit subscription"
                                                    ><Crown className="w-4 h-4" /></button>
                                                    <button
                                                        onClick={() => handleToggleAdmin(user.id)}
                                                        className={`p-1.5 transition-colors ${user.isAdmin ? "text-blue-400" : "text-zinc-400 hover:text-blue-400"}`}
                                                        title="Toggle admin"
                                                    ><Shield className="w-4 h-4" /></button>
                                                    {user.isBanned ? (
                                                        <button onClick={() => handleUnbanUser(user.id)} className="p-1.5 text-green-400 hover:text-green-300" title="Unban"><CheckCircle className="w-4 h-4" /></button>
                                                    ) : (
                                                        <button onClick={() => { setSelectedUser(user); setBanForm({ reason: "", duration: "permanent" }); setShowBanModal(true); }} className="p-1.5 text-zinc-400 hover:text-red-400" title="Ban"><Ban className="w-4 h-4" /></button>
                                                    )}
                                                    <button onClick={() => handleDeleteUser(user.id)} className="p-1.5 text-zinc-400 hover:text-red-400" title="Delete"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            {/* Ban Modal */}
            {showBanModal && selectedUser && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">Ban User</h2>
                            <button onClick={() => setShowBanModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Reason</label>
                                <input type="text" value={banForm.reason} onChange={e => setBanForm({ ...banForm, reason: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" placeholder="Reason..." />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Duration</label>
                                <select value={banForm.duration} onChange={e => setBanForm({ ...banForm, duration: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700">
                                    <option value="1">1 hour</option>
                                    <option value="24">24 hours</option>
                                    <option value="168">7 days</option>
                                    <option value="720">30 days</option>
                                    <option value="permanent">Permanent</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowBanModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={handleBanUser} className="h-9 px-3 bg-red-500 text-white text-sm font-medium rounded-md hover:bg-red-600">Ban</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Subscription Modal */}
            {showSubModal && selectedUser && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">Edit Subscription</h2>
                            <button onClick={() => setShowSubModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Plan</label>
                                <select value={subForm.type} onChange={e => setSubForm({ ...subForm, type: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700">
                                    <option value="free">Free</option>
                                    <option value="pro">Pro</option>
                                    <option value="enterprise">Enterprise</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Expires (optional)</label>
                                <input type="datetime-local" value={subForm.endsAt} onChange={e => setSubForm({ ...subForm, endsAt: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowSubModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={handleUpdateSub} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">Save</button>
                        </div>
                    </div>
                </div>
            )}

            {/* IP Ban Modal */}
            {showIPModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">Ban IP</h2>
                            <button onClick={() => setShowIPModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">IP Address</label>
                                <input type="text" value={ipForm.ip} onChange={e => setIPForm({ ...ipForm, ip: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white font-mono focus:outline-none focus:border-zinc-700" placeholder="192.168.1.1" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Reason</label>
                                <input type="text" value={ipForm.reason} onChange={e => setIPForm({ ...ipForm, reason: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" placeholder="Reason..." />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Duration</label>
                                <select value={ipForm.duration} onChange={e => setIPForm({ ...ipForm, duration: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700">
                                    <option value="24">24 hours</option>
                                    <option value="168">7 days</option>
                                    <option value="720">30 days</option>
                                    <option value="permanent">Permanent</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowIPModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={handleBanIP} className="h-9 px-3 bg-red-500 text-white text-sm font-medium rounded-md hover:bg-red-600">Ban</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-md">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h2 className="text-sm font-medium text-white">Edit User: {selectedUser.username}</h2>
                            <button onClick={() => setShowEditModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Full Name</label>
                                <input type="text" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
                                <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">Username</label>
                                <input type="text" value={editForm.username} onChange={e => setEditForm({ ...editForm, username: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1.5">New Password (leave blank to keep current)</label>
                                <input type="password" value={editForm.password} onChange={e => setEditForm({ ...editForm, password: e.target.value })} className="w-full h-9 px-3 bg-black border border-zinc-800 rounded-md text-sm text-white focus:outline-none focus:border-zinc-700" placeholder="••••••••" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
                            <button onClick={() => setShowEditModal(false)} className="h-9 px-3 text-sm text-zinc-400 hover:text-white">Cancel</button>
                            <button onClick={handleUpdateUser} className="h-9 px-3 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-md hover:bg-lime-300">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Modal */}
            {showStatsModal && selectedUser && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-lg">
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <div className="flex items-center gap-3">
                                <BarChart3 className="w-4 h-4 text-indigo-400" />
                                <h2 className="text-sm font-medium text-white">Security & Activity: {selectedUser.username}</h2>
                            </div>
                            <button onClick={() => setShowStatsModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-black/40 border border-zinc-800 p-4 rounded-xl">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">Last Login IP</p>
                                    <p className="text-sm font-mono text-zinc-300">{selectedUser.lastLoginIp || "Never"}</p>
                                </div>
                                <div className="bg-black/40 border border-zinc-800 p-4 rounded-xl">
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">Last Activity</p>
                                    <p className="text-sm text-zinc-300">{selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString() : "Never"}</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Engagement</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="bg-zinc-800/50 p-3 rounded-lg text-center">
                                        <p className="text-lg font-bold text-white">{selectedUser._count.forumTopics}</p>
                                        <p className="text-[10px] text-zinc-500">Topics</p>
                                    </div>
                                    <div className="bg-zinc-800/50 p-3 rounded-lg text-center">
                                        <p className="text-lg font-bold text-white">{selectedUser._count.forumReplies}</p>
                                        <p className="text-[10px] text-zinc-500">Replies</p>
                                    </div>
                                    <div className="bg-zinc-800/50 p-3 rounded-lg text-center">
                                        <p className="text-lg font-bold text-white">{selectedUser._count.supportTickets}</p>
                                        <p className="text-[10px] text-zinc-500">Tickets</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-zinc-800 flex justify-end">
                            <button onClick={() => setShowStatsModal(false)} className="h-9 px-4 bg-zinc-800 text-white text-xs font-bold rounded-lg hover:bg-zinc-700 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    </AdminPageWrapper>
    );
}

