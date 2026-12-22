"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import {
    Settings,
    ToggleLeft,
    ToggleRight,
    AlertTriangle,
    Save,
    Layout,
    Search,
    RefreshCw,
    MessageSquare,
    CheckCircle2,
    XCircle,
    Palette,
    Shield,
    Globe,
    Zap,
    Lock,
    Image as ImageIcon,
    Monitor,
    Plus,
    Trash2,
    Sparkles,
    Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { TEMPLATES } from "@/lib/themes";
import { getGlobalSettings, updateGlobalSettings, toggleThemeStatus, updateThemeConfig, getThemeUsageStats } from "@/app/actions/admin-settings";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Users, Star, Award, Code } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { getGlobalBranding, updateGlobalBranding, getAllPageSettings, updatePageSettings, deletePageSettings, getGeoBrandings, addGeoBranding, removeGeoBranding, updateGeoBrandingSettings, resetSeoToDefaults } from "@/app/actions/branding-seo";
import { uploadLogo } from "@/app/actions/upload-logo";

interface PageStatus {
    id?: string;
    path: string;
    isEnabled: boolean;
    message: string | null;
}

interface CustomPageSEO {
    id?: string;
    path: string;
    title: string;
    description: string;
    logoUrl: string;
    ogImage: string;
    twitterImage: string;
    updatedAt?: string | Date;
}

function Crown({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
        </svg>
    );
}

const PUBLIC_PAGES = [
    { path: "/", label: "Landing Page" },
    { path: "/about", label: "About Us" },
    { path: "/careers", label: "Careers" },
    { path: "/features", label: "Features" },
    { path: "/pricing", label: "Pricing" },
    { path: "/contact", label: "Contact" },
    { path: "/blog", label: "Blog" },
    { path: "/forum", label: "Forum" },
    { path: "/community", label: "Community" },
    { path: "/showcase", label: "Showcase" },
    { path: "/status", label: "Status Page" },
    { path: "/faq", label: "FAQ" },
    { path: "/docs", label: "Documentation" },
    { path: "/help", label: "Help Center" },
    { path: "/theme-builder", label: "Theme Builder" },
    { path: "/integrations", label: "Integrations" },
    { path: "/dashboard", label: "User Dashboard" },
];

export default function AdminControlPage() {
    const [activeTab, setActiveTab] = useState<"pages" | "themes" | "limits" | "branding" | "languages">("pages");
    const [statuses, setStatuses] = useState<PageStatus[]>([]);
    const [globalSettings, setGlobalSettings] = useState<any>(null);
    const [pageSettings, setPageSettings] = useState<CustomPageSEO[]>([]);
    const [geoBrandings, setGeoBrandings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [editingSeo, setEditingSeo] = useState<CustomPageSEO | null>(null);
    const [themeUsage, setThemeUsage] = useState<Record<string, number>>({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statusRes, settingsData, pSettings, geoBrandingData, usageStats] = await Promise.all([
                fetch("/api/admin/control").then(res => res.json()),
                getGlobalSettings(),
                getAllPageSettings(),
                getGeoBrandings(),
                getThemeUsageStats()
            ]);
            setStatuses(Array.isArray(statusRes) ? statusRes : []);
            setGlobalSettings(settingsData);
            setPageSettings(Array.isArray(pSettings) ? pSettings : [] as any);
            setGeoBrandings(Array.isArray(geoBrandingData) ? geoBrandingData : []);
            setThemeUsage(usageStats || {});
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load settings");
        } finally {
            setLoading(false);
        }
    };

    const handlePageToggle = async (path: string, currentlyEnabled: boolean) => {
        const existing = statuses.find(s => s.path === path);
        await updatePageStatus(path, !currentlyEnabled, existing?.message || null);
    };

    const updatePageStatus = async (path: string, isEnabled: boolean, message: string | null) => {
        try {
            setSaving(path);
            const response = await fetch("/api/admin/control", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path, isEnabled, message }),
            });

            if (response.ok) {
                const updated = await response.json();
                setStatuses(prev => {
                    const index = prev.findIndex(s => s.path === path);
                    if (index >= 0) {
                        const next = [...prev];
                        next[index] = updated;
                        return next;
                    }
                    return [...prev, updated];
                });
                toast.success(`Updated ${path}`);
            }
        } finally {
            setSaving(null);
        }
    };

    const handleToggleTheme = async (themeId: string) => {
        try {
            setSaving(themeId);
            const updated = await toggleThemeStatus(themeId);
            setGlobalSettings(updated);
            toast.success(`Theme ${themeId} visibility updated`);
        } catch {
            toast.error("Failed to update theme status");
        } finally {
            setSaving(null);
        }
    };

    const handleUpdateThemeMode = async (themeId: string, mode: 'light' | 'dark' | null) => {
        try {
            setSaving(`${themeId}-mode`);
            const updated = await updateThemeConfig(themeId, { forcedMode: mode });
            setGlobalSettings(updated);
            toast.success("Theme mode updated");
        } finally {
            setSaving(null);
        }
    };

    const handleUpdateThemeConfig = async (themeId: string, config: any) => {
        try {
            setSaving(`${themeId}-config`);
            const updated = await updateThemeConfig(themeId, config);
            setGlobalSettings(updated);
            toast.success("Theme configuration updated");
        } finally {
            setSaving(null);
        }
    };

    const handleUpdateLimits = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            setSaving("limits");
            const updated = await updateGlobalSettings({
                // Links
                freeLinksLimit: parseInt(formData.get("freeLinksLimit") as string) || 0,
                proLinksLimit: parseInt(formData.get("proLinksLimit") as string) || 0,
                proPlusLinksLimit: parseInt(formData.get("proPlusLinksLimit") as string) || -1,
                // Knowledge
                freeKnowledgeLimit: parseInt(formData.get("freeKnowledgeLimit") as string) || 0,
                proKnowledgeLimit: parseInt(formData.get("proKnowledgeLimit") as string) || 0,
                proPlusKnowledgeLimit: parseInt(formData.get("proPlusKnowledgeLimit") as string) || -1,
                // Appointments
                freeAppointmentsLimit: parseInt(formData.get("freeAppointmentsLimit") as string) || 0,
                proAppointmentsLimit: parseInt(formData.get("proAppointmentsLimit") as string) || 0,
                proPlusAppointmentsLimit: parseInt(formData.get("proPlusAppointmentsLimit") as string) || -1,
                // API Keys
                freeApiKeyLimit: parseInt(formData.get("freeApiKeyLimit") as string) || 0,
                proApiKeyLimit: parseInt(formData.get("proApiKeyLimit") as string) || 0,
                proPlusApiKeyLimit: parseInt(formData.get("proPlusApiKeyLimit") as string) || 0,
                // AI Hub
                freeAiHubLimit: parseInt(formData.get("freeAiHubLimit") as string) || 0,
                proAiHubLimit: parseInt(formData.get("proAiHubLimit") as string) || 0,
                proPlusAiHubLimit: parseInt(formData.get("proPlusAiHubLimit") as string) || -1,
                // Widgets
                widgetsEnabled: formData.get("widgetsEnabled") === "on",
                widgetsPremiumOnly: formData.get("widgetsPremiumOnly") === "on",
            });
            setGlobalSettings(updated);
            toast.success("Global limits updated");
        } catch {
            toast.error("Failed to update limits");
        } finally {
            setSaving(null);
        }
    };

    const handleUpdateBranding = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            setSaving("branding");
            const data = {
                logo1Url: formData.get("logo1Url") as string,
                logo2Url: formData.get("logo2Url") as string,
                logo3Url: formData.get("logo3Url") as string,
                activeLogoSelect: parseInt(formData.get("activeLogoSelect") as string) || 1,
                siteTitle: formData.get("siteTitle") as string,
                siteDescription: formData.get("siteDescription") as string,
                ogImage: formData.get("ogImage") as string,
                twitterImage: formData.get("twitterImage") as string,
            };

            const updated = await updateGlobalBranding(data);
            setGlobalSettings(updated);
            toast.success("Branding and SEO updated");
        } catch {
            toast.error("Failed to update branding");
        } finally {
            setSaving(null);
        }
    };

    const handleAddPageSEO = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            setSaving("page-seo");
            const data: any = {
                path: formData.get("path") as string,
                title: formData.get("title") as string,
                description: formData.get("description") as string,
                logoUrl: formData.get("logoUrl") as string,
                ogImage: formData.get("ogImage") as string,
                twitterImage: formData.get("twitterImage") as string,
            };

            const editId = formData.get("id") as string;
            if (editId) {
                data.id = editId;
            }

            if (!data.path.startsWith("/")) {
                toast.error("Path must start with /");
                setSaving(null);
                return;
            }

            const updated = await updatePageSettings(data);
            setPageSettings(prev => {
                const index = prev.findIndex(p => p.path === data.path);
                if (index >= 0) {
                    const next = [...prev];
                    next[index] = updated as any;
                    return next;
                }
                return [...prev, updated as any];
            });
            toast.success(editId ? `Updated SEO for ${data.path}` : `SEO updated for ${data.path}`);
            e.currentTarget.reset();
            setEditingSeo(null);
        } catch {
            toast.error("Failed to update page SEO");
        } finally {
            setSaving(null);
        }
    };

    const handleDeletePageSetting = async (id: string, path: string) => {
        try {
            setSaving(id);
            await deletePageSettings(id);
            setPageSettings(prev => prev.filter(p => p.id !== id));
            toast.success(`Deleted SEO override for ${path}`);
        } catch {
            toast.error("Failed to delete settings");
        } finally {
            setSaving(null);
        }
    };

    const handleAddGeoBranding = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        try {
            setSaving("geo-add");
            const newItem = await addGeoBranding({
                countryCode: formData.get("countryCode") as string,
                logoUrl: formData.get("logoUrl") as string
            });
            setGeoBrandings(prev => [...prev, newItem].sort((a, b) => a.countryCode.localeCompare(b.countryCode)));
            toast.success("Geo branding added");
            e.currentTarget.reset();
        } catch {
            toast.error("Failed to add geo branding");
        } finally {
            setSaving(null);
        }
    };

    const handleRemoveGeoBranding = async (id: string) => {
        try {
            setSaving(id);
            await removeGeoBranding(id);
            setGeoBrandings(prev => prev.filter(item => item.id !== id));
            toast.success("Geo branding removed");
        } catch {
            toast.error("Failed to remove geo branding");
        } finally {
            setSaving(null);
        }
    };

    const handleToggleGeoBranding = async (checked: boolean) => {
        try {
            setSaving("geo-toggle");
            await updateGeoBrandingSettings(checked);
            setGlobalSettings((prev: any) => ({ ...prev, geoBrandingEnabled: checked }));
            toast.success(`Geo branding ${checked ? 'enabled' : 'disabled'}`);
        } catch {
            toast.error("Failed to toggle geo branding");
        } finally {
            setSaving(null);
        }
    };

    const handleResetSeo = async () => {
        if (!confirm("Are you sure? This will overwrite current global SEO settings.")) return;
        try {
            setSaving("seo-reset");
            await resetSeoToDefaults();
            // Refresh settings to show new values
            const newSettings = await getGlobalSettings();
            setGlobalSettings(newSettings);
            toast.success("SEO reset to smart defaults");
        } catch {
            toast.error("Failed to reset SEO");
        } finally {
            setSaving(null);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, num: number) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("logoNum", num.toString());

        try {
            setSaving(`logo${num}-upload`);
            const res = await uploadLogo(formData);
            if (res.success && res.url) {
                setGlobalSettings((prev: any) => ({ ...prev, [`logo${num}Url`]: res.url }));
                toast.success(`Logo ${num} uploaded successfully`);
            } else {
                toast.error(res.error || "Failed to upload logo");
            }
        } catch (error) {
            toast.error("An error occurred during upload");
        } finally {
            setSaving(null);
        }
    };

    const getStatusForPath = (path: string) => {
        return statuses.find(s => s.path === path) || { path, isEnabled: true, message: null };
    };

    return (
        <div className="min-h-screen bg-background text-zinc-100 flex font-sans selection:bg-blue-500/30">
            <AdminSidebar />

            <main className="flex-1 min-h-screen flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />

                <header className="h-16 border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-10">
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">System Control</h1>
                        <p className="text-xs text-zinc-500">Manage platform-wide settings and availability</p>
                    </div>
                </header>

                <div className="p-8 max-w-5xl mx-auto w-full space-y-8 relative z-0">
                    {/* Tabs */}
                    <div className="flex p-1 bg-zinc-900/50 border border-zinc-800/50 rounded-xl w-fit">
                        {[
                            { id: "pages", icon: Globe, label: "Pages" },
                            { id: "themes", icon: Palette, label: "Themes" },
                            { id: "limits", icon: Zap, label: "Limits" },
                            { id: "branding", icon: ImageIcon, label: "Branding" },
                            { id: "languages", icon: Globe, label: "Languages" }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "text-zinc-400 hover:text-zinc-200"}`}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                            <p className="text-zinc-500 text-sm font-medium">Synchronizing system settings...</p>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {activeTab === "pages" && (
                                <div className="grid gap-4">
                                    {PUBLIC_PAGES.map((page) => {
                                        const status = getStatusForPath(page.path);
                                        const isSaving = saving === page.path;
                                        return (
                                            <div key={page.path} className="group bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-5 backdrop-blur-sm flex items-center justify-between hover:bg-zinc-900/60 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className={`p-2.5 rounded-lg ${status.isEnabled ? "bg-blue-500/10 text-blue-400" : "bg-zinc-800 text-zinc-500"}`}>
                                                        <Layout className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-bold text-white">{page.label}</h3>
                                                        <p className="text-[10px] text-zinc-500 font-mono tracking-wider">{page.path}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className={`text-[10px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded-full ${status.isEnabled ? "text-emerald-400 bg-emerald-400/5" : "text-amber-400 bg-amber-400/5"}`}>
                                                        {status.isEnabled ? "ONLINE" : "OFFLINE"}
                                                    </span>
                                                    <Switch
                                                        checked={status.isEnabled}
                                                        onCheckedChange={() => handlePageToggle(page.path, status.isEnabled)}
                                                        disabled={isSaving}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {activeTab === "themes" && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {TEMPLATES.map((theme) => {
                                        const config = globalSettings?.disabledThemes?.[theme.id] || { isDisabled: false, forcedMode: null, minTier: null, isFeatured: false, isNew: false, customCSS: "" };
                                        const isDisabled = config.isDisabled;
                                        const isSaving = saving === theme.id || saving === `${theme.id}-mode` || saving === `${theme.id}-config`;
                                        const usageCount = themeUsage[theme.id] || 0;

                                        return (
                                            <div key={theme.id} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-6 backdrop-blur-sm hover:bg-zinc-900/60 transition-all space-y-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-zinc-800 shadow-xl" style={{ background: theme.colors[0] }}>
                                                            <div className="w-full h-4" style={{ background: theme.colors[1] }} />
                                                            <div className="w-full h-4" style={{ background: theme.colors[2] }} />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <h3 className="text-sm font-bold text-white">{theme.name}</h3>
                                                                {config.isFeatured && <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30 text-[9px] h-4"><Star className="w-2 h-2 mr-1 fill-amber-500" /> Featured</Badge>}
                                                                {config.isNew && <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-[9px] h-4">New</Badge>}
                                                            </div>
                                                            <div className="flex items-center gap-3 mt-1">
                                                                <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                                                                    <Users className="w-3 h-3" />
                                                                    <span>{usageCount} users</span>
                                                                </div>
                                                                <div className="w-1 h-1 rounded-full bg-zinc-800" />
                                                                <span className="text-[10px] text-zinc-500">{theme.category}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-zinc-500 hover:text-blue-400 hover:bg-blue-400/10"
                                                            onClick={() => window.open(`/admin/pre?theme=${theme.id}`, '_blank')}
                                                            title="Önizle"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                        <Switch
                                                            checked={!isDisabled}
                                                            onCheckedChange={() => handleToggleTheme(theme.id)}
                                                            disabled={isSaving}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800/50">
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                                                            <Zap className="w-3 h-3 text-lime-400" /> Forced Mode
                                                        </label>
                                                        <Select
                                                            value={config.forcedMode || "auto"}
                                                            onValueChange={(val) => handleUpdateThemeMode(theme.id, val === "auto" ? null : val as any)}
                                                            disabled={isSaving}
                                                        >
                                                            <SelectTrigger className="w-full h-8 text-[10px] bg-black/40 border-zinc-800">
                                                                <SelectValue placeholder="Auto" />
                                                            </SelectTrigger>
                                                            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                                                <SelectItem value="auto">Auto (User)</SelectItem>
                                                                <SelectItem value="light">Always Light</SelectItem>
                                                                <SelectItem value="dark">Always Dark</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                                                            <Award className="w-3 h-3 text-purple-400" /> Access Tier
                                                        </label>
                                                        <Select
                                                            value={config.minTier || "auto"}
                                                            onValueChange={(val) => handleUpdateThemeConfig(theme.id, { minTier: val === "auto" ? null : val })}
                                                            disabled={isSaving}
                                                        >
                                                            <SelectTrigger className="w-full h-8 text-[10px] bg-black/40 border-zinc-800">
                                                                <SelectValue placeholder="Default" />
                                                            </SelectTrigger>
                                                            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                                                <SelectItem value="auto">Default ({theme.minTier || (theme.isPremium ? 'pro' : 'free')})</SelectItem>
                                                                <SelectItem value="free">Free</SelectItem>
                                                                <SelectItem value="pro">Pro</SelectItem>
                                                                <SelectItem value="proplus">Pro Plus</SelectItem>
                                                                <SelectItem value="enterprise">Enterprise</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6 pt-2">
                                                    <div className="flex items-center gap-2">
                                                        <Switch
                                                            id={`featured-${theme.id}`}
                                                            checked={config.isFeatured}
                                                            onCheckedChange={(val) => handleUpdateThemeConfig(theme.id, { isFeatured: val })}
                                                            disabled={isSaving}
                                                            className="scale-75"
                                                        />
                                                        <label htmlFor={`featured-${theme.id}`} className="text-[10px] font-medium text-zinc-400 cursor-pointer">Featured</label>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Switch
                                                            id={`new-${theme.id}`}
                                                            checked={config.isNew}
                                                            onCheckedChange={(val) => handleUpdateThemeConfig(theme.id, { isNew: val })}
                                                            disabled={isSaving}
                                                            className="scale-75"
                                                        />
                                                        <label htmlFor={`new-${theme.id}`} className="text-[10px] font-medium text-zinc-400 cursor-pointer">New Badge</label>
                                                    </div>
                                                </div>

                                                <div className="space-y-2 pt-2">
                                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                                                        <Code className="w-3 h-3 text-blue-400" /> Custom CSS Inject
                                                    </label>
                                                    <Textarea
                                                        placeholder=".profile-root { filter: saturate(1.2); }"
                                                        value={config.customCSS || ""}
                                                        onChange={(e) => {
                                                            // Local state update for immediate feedback could be done, but for now direct update
                                                        }}
                                                        onBlur={(e) => handleUpdateThemeConfig(theme.id, { customCSS: e.target.value })}
                                                        className="text-[10px] font-mono bg-black/40 border-zinc-800 h-16 min-h-[64px]"
                                                        disabled={isSaving}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {activeTab === "limits" && (
                                <div className="max-w-4xl">
                                    <form onSubmit={handleUpdateLimits} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-8">
                                        <div className="flex items-center gap-3 pb-6 border-b border-zinc-800/50">
                                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                                <Zap className="w-6 h-6 text-blue-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white">Platform Limits</h3>
                                                <p className="text-sm text-zinc-500">Configure default restrictions for users across all tiers</p>
                                            </div>
                                        </div>

                                        {/* Global Feature Toggles */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-black/20 rounded-xl border border-zinc-800/50">
                                            <h4 className="col-span-full text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Global Feature Controls</h4>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <label className="text-sm font-medium text-white">Widgets System</label>
                                                    <p className="text-xs text-zinc-500">Enable/disable widgets globally</p>
                                                </div>
                                                <Switch
                                                    name="widgetsEnabled"
                                                    defaultChecked={globalSettings?.widgetsEnabled ?? true}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <label className="text-sm font-medium text-white">Premium Widgets Only</label>
                                                    <p className="text-xs text-zinc-500">Require paid plan for widgets</p>
                                                </div>
                                                <Switch
                                                    name="widgetsPremiumOnly"
                                                    defaultChecked={globalSettings?.widgetsPremiumOnly ?? false}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-8">
                                            {/* Helper for Column Headers */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2 px-1">
                                                <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                                                    <p>Free Tier</p>
                                                </div>
                                                <div className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                                                    <Crown className="w-3 h-3" />
                                                    <p>Pro Tier</p>
                                                </div>
                                                <div className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                                                    <Crown className="w-3 h-3 text-purple-400" />
                                                    <p>Pro+ / Plus Tier</p>
                                                </div>
                                            </div>

                                            {/* Links Limits */}
                                            <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    <Globe className="w-4 h-4 text-zinc-400" /> Links
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <Input name="freeLinksLimit" type="number" defaultValue={globalSettings?.freeLinksLimit ?? 5} className="bg-black/50 border-zinc-800" placeholder="Free Limit" />
                                                    <Input name="proLinksLimit" type="number" defaultValue={globalSettings?.proLinksLimit ?? 50} className="bg-black/50 border-blue-900/30 ring-blue-500/10" placeholder="Pro Limit" />
                                                    <Input name="proPlusLinksLimit" type="number" defaultValue={globalSettings?.proPlusLinksLimit ?? -1} className="bg-black/50 border-purple-900/30 ring-purple-500/10" placeholder="-1 for Unlimited" />
                                                </div>
                                            </div>

                                            {/* Knowledge Limits */}
                                            <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    <MessageSquare className="w-4 h-4 text-zinc-400" /> Knowledge Blocks
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <Input name="freeKnowledgeLimit" type="number" defaultValue={globalSettings?.freeKnowledgeLimit ?? 3} className="bg-black/50 border-zinc-800" />
                                                    <Input name="proKnowledgeLimit" type="number" defaultValue={globalSettings?.proKnowledgeLimit ?? 20} className="bg-black/50 border-blue-900/30" />
                                                    <Input name="proPlusKnowledgeLimit" type="number" defaultValue={globalSettings?.proPlusKnowledgeLimit ?? -1} className="bg-black/50 border-purple-900/30" placeholder="-1 for Unlimited" />
                                                </div>
                                            </div>

                                            {/* Appointments Limits */}
                                            <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    <Layout className="w-4 h-4 text-zinc-400" /> Appointments
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <Input name="freeAppointmentsLimit" type="number" defaultValue={globalSettings?.freeAppointmentsLimit ?? 2} className="bg-black/50 border-zinc-800" />
                                                    <Input name="proAppointmentsLimit" type="number" defaultValue={globalSettings?.proAppointmentsLimit ?? 20} className="bg-black/50 border-blue-900/30" />
                                                    <Input name="proPlusAppointmentsLimit" type="number" defaultValue={globalSettings?.proPlusAppointmentsLimit ?? -1} className="bg-black/50 border-purple-900/30" placeholder="-1 for Unlimited" />
                                                </div>
                                            </div>

                                            {/* API Key Limits */}
                                            <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    <Shield className="w-4 h-4 text-zinc-400" /> API Keys
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <Input name="freeApiKeyLimit" type="number" defaultValue={globalSettings?.freeApiKeyLimit ?? 0} className="bg-black/50 border-zinc-800" />
                                                    <Input name="proApiKeyLimit" type="number" defaultValue={globalSettings?.proApiKeyLimit ?? 3} className="bg-black/50 border-blue-900/30" />
                                                    <Input name="proPlusApiKeyLimit" type="number" defaultValue={globalSettings?.proPlusApiKeyLimit ?? 10} className="bg-black/50 border-purple-900/30" />
                                                </div>
                                            </div>

                                            {/* AI Hub Limits */}
                                            <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                    <Zap className="w-4 h-4 text-zinc-400" /> AI Hub / Commands
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <Input name="freeAiHubLimit" type="number" defaultValue={globalSettings?.freeAiHubLimit ?? 5} className="bg-black/50 border-zinc-800" />
                                                    <Input name="proAiHubLimit" type="number" defaultValue={globalSettings?.proAiHubLimit ?? 50} className="bg-black/50 border-blue-900/30" />
                                                    <Input name="proPlusAiHubLimit" type="number" defaultValue={globalSettings?.proPlusAiHubLimit ?? -1} className="bg-black/50 border-purple-900/30" placeholder="-1 for Unlimited" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t border-zinc-800/50 flex justify-end">
                                            <Button type="submit" disabled={saving === "limits"} className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-8 rounded-xl shadow-lg shadow-blue-900/20">
                                                {saving === "limits" ? (
                                                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                                                ) : (
                                                    <Save className="w-4 h-4 mr-2" />
                                                )}
                                                Update System Limits
                                            </Button>
                                        </div>
                                    </form>

                                    <div className="mt-8 bg-amber-500/5 border border-amber-500/10 rounded-xl p-6 flex gap-4">
                                        <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
                                        <div>
                                            <h4 className="text-sm font-bold text-amber-500 mb-1">Warning: Real-time Effect</h4>
                                            <p className="text-xs text-amber-500/70 leading-relaxed">
                                                Changes to global limits take immediate effect. Users currently exceeding new limits will not be able to create new items but their existing items will remain.
                                                Use -1 for unlimited access.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "branding" && (
                                <div className="space-y-8">
                                    <form onSubmit={handleUpdateBranding} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-8">
                                        <div className="flex items-center gap-3 pb-6 border-b border-zinc-800/50">
                                            <div className="p-3 bg-purple-500/10 rounded-xl">
                                                <ImageIcon className="w-6 h-6 text-purple-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white">Global Branding & SEO</h3>
                                                <p className="text-sm text-zinc-500">Manage site-wide logos and default search engine optimization</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                            <div className="space-y-6">
                                                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Logo Selection</h4>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                    {[1, 2, 3].map(num => (
                                                        <div key={num} className="space-y-2">
                                                            <label className="text-xs font-bold text-zinc-500 flex items-center justify-between">
                                                                <span>Logo {num}</span>
                                                                {saving === `logo${num}-upload` && <RefreshCw className="w-3 h-3 animate-spin text-blue-400" />}
                                                            </label>
                                                            <div className="relative group aspect-square rounded-xl overflow-hidden border border-zinc-800 bg-black/40 flex items-center justify-center">
                                                                <img
                                                                    src={(globalSettings as any)?.[`logo${num}Url`] || "/logo.png"}
                                                                    alt={`Logo ${num}`}
                                                                    className="max-w-[80%] max-h-[80%] object-contain"
                                                                />
                                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                    <div className="flex flex-col gap-2 p-2 w-full h-full items-center justify-center relative">
                                                                        <label className="cursor-pointer bg-blue-600/20 text-blue-400 hover:bg-blue-600/40 border border-blue-500/30 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-2">
                                                                            <ImageIcon className="w-3.5 h-3.5" /> Upload File
                                                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload(e, num)} disabled={saving === `logo${num}-upload`} />
                                                                        </label>
                                                                        <Input
                                                                            name={`logo${num}Url`}
                                                                            value={(globalSettings as any)?.[`logo${num}Url`] || "/logo.png"}
                                                                            onChange={(e) => setGlobalSettings((prev: any) => ({ ...prev, [`logo${num}Url`]: e.target.value }))}
                                                                            className="h-7 text-[10px] bg-zinc-900 border-zinc-700 mt-2"
                                                                            placeholder="URL"
                                                                        />
                                                                        <div className="flex items-center gap-2 mt-2">
                                                                            <input
                                                                                type="radio"
                                                                                name="activeLogoSelect"
                                                                                value={num}
                                                                                checked={globalSettings?.activeLogoSelect === num}
                                                                                onChange={() => setGlobalSettings((prev: any) => ({ ...prev, activeLogoSelect: num }))}
                                                                                className="w-3 h-3 accent-blue-500"
                                                                            />
                                                                            <span className="text-[10px] text-white">Set Active</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Default SEO</h4>
                                                <div className="space-y-4">
                                                    <div className="space-y-1.5">
                                                        <label className="text-xs font-bold text-zinc-500">Site Title</label>
                                                        <Input name="siteTitle" defaultValue={globalSettings?.siteTitle} className="bg-black/50 border-zinc-800" />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <label className="text-xs font-bold text-zinc-500">Description</label>
                                                        <Input name="siteDescription" defaultValue={globalSettings?.siteDescription} className="bg-black/50 border-zinc-800" />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <label className="text-xs font-bold text-zinc-500">OG Image URL</label>
                                                            <Input name="ogImage" defaultValue={globalSettings?.ogImage} className="bg-black/50 border-zinc-800" />
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            <label className="text-xs font-bold text-zinc-500">Twitter Image URL</label>
                                                            <Input name="twitterImage" defaultValue={globalSettings?.twitterImage} className="bg-black/50 border-zinc-800" />
                                                        </div>
                                                    </div>
                                                    <div className="pt-2">
                                                        <Button
                                                            type="button"
                                                            onClick={handleResetSeo}
                                                            disabled={saving === "seo-reset"}
                                                            variant="outline"
                                                            className="w-full text-xs h-8 border-zinc-700 hover:bg-zinc-800 text-zinc-400"
                                                        >
                                                            {saving === "seo-reset" ? <RefreshCw className="w-3 h-3 animate-spin mr-2" /> : <Sparkles className="w-3 h-3 mr-2" />}
                                                            Reset to Smart Defaults
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t border-zinc-800/50 flex justify-end">
                                            <Button type="submit" disabled={saving === "branding"} className="bg-purple-600 hover:bg-purple-500 text-[#0B0B0C] font-bold h-11 px-8 rounded-xl shadow-lg shadow-purple-900/20">
                                                {saving === "branding" ? (
                                                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                                                ) : (
                                                    <Save className="w-4 h-4 mr-2" />
                                                )}
                                                Save Branding Settings
                                            </Button>
                                        </div>
                                    </form>

                                    {/* Geo Branding Section */}
                                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-6">
                                        <div className="flex items-center justify-between pb-6 border-b border-zinc-800/50">
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 bg-emerald-500/10 rounded-xl">
                                                    <Globe className="w-6 h-6 text-emerald-400" />
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-bold text-white">Geo-Targeting</h3>
                                                    <p className="text-sm text-zinc-500">Display different logos based on visitor country</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-bold uppercase ${globalSettings?.geoBrandingEnabled ? "text-emerald-400" : "text-zinc-500"}`}>
                                                    {globalSettings?.geoBrandingEnabled ? "Enabled" : "Disabled"}
                                                </span>
                                                <Switch
                                                    checked={globalSettings?.geoBrandingEnabled ?? false}
                                                    onCheckedChange={handleToggleGeoBranding}
                                                    disabled={saving === "geo-toggle"}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Add Country Rule</h4>
                                                <form onSubmit={handleAddGeoBranding} className="space-y-4">
                                                    <Input name="countryCode" placeholder="Country Code (e.g. US, TR, DE)" className="bg-black/50 border-zinc-800 uppercase" maxLength={2} required />
                                                    <Input name="logoUrl" placeholder="Logo URL for this country" className="bg-black/50 border-zinc-800" required />
                                                    <Button type="submit" disabled={saving === "geo-add"} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-11 font-bold">
                                                        {saving === "geo-add" ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                                                        Add Rule
                                                    </Button>
                                                </form>
                                            </div>

                                            <div className="space-y-4">
                                                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Active Rules</h4>
                                                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                                                    {geoBrandings.length === 0 ? (
                                                        <p className="text-zinc-500 text-sm italic">No geo-targeting rules set.</p>
                                                    ) : (
                                                        geoBrandings.map(rule => (
                                                            <div key={rule.id} className="flex items-center justify-between p-3 bg-black/40 border border-zinc-800/50 rounded-lg">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-5 bg-zinc-800 rounded flex items-center justify-center text-[10px] font-bold text-zinc-400">
                                                                        {rule.countryCode}
                                                                    </div>
                                                                    <div className="w-6 h-6 rounded bg-zinc-800 overflow-hidden">
                                                                        <img src={rule.logoUrl} alt={rule.countryCode} className="w-full h-full object-contain" />
                                                                    </div>
                                                                    <span className="text-xs text-zinc-400 truncate max-w-[150px]">{rule.logoUrl}</span>
                                                                </div>
                                                                <Button
                                                                    onClick={() => handleRemoveGeoBranding(rule.id)}
                                                                    disabled={saving === rule.id}
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-zinc-600 hover:text-red-400 hover:bg-red-400/10"
                                                                >
                                                                    <Trash2 className="w-3 h-3" />
                                                                </Button>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-6">
                                        <div className="flex items-center gap-3 pb-6 border-b border-zinc-800/50">
                                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                                <Monitor className="w-6 h-6 text-blue-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white">{editingSeo ? "Edit Page SEO Override" : "Add Page SEO Override"}</h3>
                                                <p className="text-sm text-zinc-500">{editingSeo ? `Editing overrides for ${editingSeo.path}` : "Custom metadata for specific paths"}</p>
                                            </div>
                                            {editingSeo && (
                                                <Button
                                                    onClick={() => {
                                                        setEditingSeo(null);
                                                        // Optional: reset form if using controlled inputs, but we rely on key/defaultValues re-render or reset
                                                    }}
                                                    variant="ghost"
                                                    size="sm"
                                                    className="ml-auto text-zinc-400 hover:text-white"
                                                >
                                                    Cancel Edit
                                                </Button>
                                            )}
                                        </div>

                                        <form onSubmit={handleAddPageSEO} key={editingSeo ? editingSeo.id : "new"} className="space-y-4">
                                            {editingSeo && <input type="hidden" name="id" value={editingSeo.id} />}
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-zinc-500">Page Path</label>
                                                <Input
                                                    name="path"
                                                    defaultValue={editingSeo?.path}
                                                    placeholder="Path (e.g., /pricing)"
                                                    className="bg-black/50 border-zinc-800 font-mono"
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-zinc-500">Page Title</label>
                                                <Input name="title" defaultValue={editingSeo?.title} placeholder="Custom Title" className="bg-black/50 border-zinc-800" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-zinc-500">Description</label>
                                                <Input name="description" defaultValue={editingSeo?.description} placeholder="Custom Description" className="bg-black/50 border-zinc-800" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-zinc-500">Logo URL Override</label>
                                                <Input name="logoUrl" defaultValue={editingSeo?.logoUrl} placeholder="Custom Logo URL" className="bg-black/50 border-zinc-800" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-zinc-500">OG Image URL</label>
                                                    <Input name="ogImage" defaultValue={editingSeo?.ogImage} placeholder="OG Image" className="bg-black/50 border-zinc-800" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-zinc-500">Twitter Image URL</label>
                                                    <Input name="twitterImage" defaultValue={editingSeo?.twitterImage} placeholder="Twitter Image" className="bg-black/50 border-zinc-800" />
                                                </div>
                                            </div>
                                            <Button type="submit" disabled={saving === "page-seo"} className={`w-full text-white rounded-xl h-11 font-bold ${editingSeo ? "bg-amber-600 hover:bg-amber-500" : "bg-blue-600 hover:bg-blue-500"}`}>
                                                {saving === "page-seo" ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : (editingSeo ? <Save className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />)}
                                                {editingSeo ? "Update SEO Override" : "Add SEO Override"}
                                            </Button>
                                        </form>
                                    </div>

                                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-6">
                                        <div className="flex items-center gap-3 pb-6 border-b border-zinc-800/50">
                                            <div className="p-3 bg-zinc-800 rounded-xl">
                                                <Globe className="w-6 h-6 text-zinc-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white">Existing SEO Overrides</h3>
                                                <p className="text-sm text-zinc-500">Manage your custom page metadata</p>
                                            </div>
                                        </div>

                                        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                            {pageSettings.length === 0 ? (
                                                <p className="text-center py-8 text-zinc-500 text-sm">No page overrides yet</p>
                                            ) : (
                                                pageSettings.map(p => (
                                                    <div key={p.id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-black/40 border border-zinc-800/50 rounded-xl hover:bg-black/60 transition-colors gap-4">
                                                        <div className="flex items-start gap-4">
                                                            {/* Optional Preview */}
                                                            {(p.logoUrl || p.ogImage) && (
                                                                <div className="w-12 h-12 shrink-0 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center">
                                                                    <img src={p.logoUrl || p.ogImage} alt="Preview" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                                                </div>
                                                            )}

                                                            <div className="space-y-1">
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-sm font-bold text-blue-400 font-mono">{p.path}</p>
                                                                    {p.updatedAt && (
                                                                        <span className="text-[10px] text-zinc-600">• {new Date(p.updatedAt).toLocaleDateString()}</span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-white font-medium line-clamp-1">{p.title || "No Custom Title"}</p>
                                                                <p className="text-[10px] text-zinc-500 line-clamp-1 max-w-[250px]">{p.description || "No description set"}</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 sm:ml-auto">
                                                            <a
                                                                href={p.path}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="p-2 text-zinc-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                                title="View Page"
                                                            >
                                                                <Globe className="w-4 h-4" />
                                                            </a>
                                                            <Button
                                                                onClick={() => {
                                                                    setEditingSeo(p);
                                                                    // Scroll to form if needed
                                                                    document.querySelector('form[name="path"]')?.scrollIntoView({ behavior: 'smooth' });
                                                                }}
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-zinc-500 hover:text-amber-400 hover:bg-amber-500/10"
                                                                title="Edit"
                                                            >
                                                                <div className="w-4 h-4">
                                                                    {/* Simple Pen Icon or use lucide Edit/Pencil */}
                                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                                                </div>
                                                            </Button>
                                                            <Button
                                                                onClick={() => p.id && handleDeletePageSetting(p.id, p.path)}
                                                                disabled={saving === p.id}
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-zinc-600 hover:text-red-400 hover:bg-red-400/10"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "languages" && (
                                <div className="max-w-4xl space-y-6">
                                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-8 backdrop-blur-sm space-y-8">
                                        <div className="flex items-center gap-3 pb-6 border-b border-zinc-800/50">
                                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                                <Globe className="w-6 h-6 text-blue-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white">Language Management</h3>
                                                <p className="text-sm text-zinc-500">Enable or disable interface languages platform-wide</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { code: "en", name: "English", flag: "🇺🇸" },
                                                { code: "tr", name: "Türkçe", flag: "🇹🇷" },
                                                { code: "fr", name: "Français", flag: "🇫🇷" },
                                                { code: "zh", name: "中文", flag: "🇨🇳" },
                                                { code: "ar", name: "العربية", flag: "🇸🇦" },
                                                { code: "es", name: "Español", flag: "🇪🇸" },
                                                { code: "hi", name: "हिन्दी", flag: "🇮🇳" }
                                            ].map((lang) => {
                                                const enabledLangs = (() => {
                                                    try {
                                                        const raw = globalSettings?.enabledLanguages || "[\"en\", \"tr\"]";
                                                        const parsed = JSON.parse(raw);
                                                        return Array.isArray(parsed) ? parsed : ["en", "tr"];
                                                    } catch {
                                                        return ["en", "tr"];
                                                    }
                                                })();
                                                const isEnabled = enabledLangs.includes(lang.code);
                                                const isSaving = saving === `lang-${lang.code}`;

                                                return (
                                                    <div key={lang.code} className="flex items-center justify-between p-4 bg-black/40 border border-zinc-800/50 rounded-xl hover:bg-black/60 transition-colors">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl">{lang.flag}</span>
                                                            <div>
                                                                <p className="text-sm font-bold text-white">{lang.name}</p>
                                                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{lang.code}</p>
                                                            </div>
                                                        </div>
                                                        <Switch
                                                            checked={isEnabled}
                                                            disabled={isSaving || lang.code === "en"} // English cannot be disabled
                                                            onCheckedChange={async (checked) => {
                                                                setSaving(`lang-${lang.code}`);
                                                                try {
                                                                    let newLangs = [...enabledLangs];
                                                                    if (checked) {
                                                                        if (!newLangs.includes(lang.code)) newLangs.push(lang.code);
                                                                    } else {
                                                                        newLangs = newLangs.filter(c => c !== lang.code);
                                                                    }
                                                                    const updated = await updateGlobalSettings({ enabledLanguages: JSON.stringify(newLangs) });
                                                                    setGlobalSettings(updated);
                                                                    toast.success(`${lang.name} ${checked ? 'enabled' : 'disabled'}`);
                                                                } catch {
                                                                    toast.error("Failed to update language settings");
                                                                } finally {
                                                                    setSaving(null);
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-6 flex gap-4">
                                        <Star className="w-6 h-6 text-blue-500 shrink-0" />
                                        <div>
                                            <h4 className="text-sm font-bold text-blue-400 mb-1">Coming Soon Policy</h4>
                                            <p className="text-xs text-blue-400/70 leading-relaxed">
                                                Disabled languages will still appear in the language selector but will be shown as "Locked / Coming Soon". 
                                                English (EN) is the core system language and cannot be disabled to ensure platform accessibility.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
