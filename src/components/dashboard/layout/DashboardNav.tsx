"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import {
    LayoutDashboard,
    User,
    Brain,
    Calendar,
    ExternalLink,
    LogOut,
    Menu,
    Sparkles,
    Sun,
    Moon,
    Link2,
    X,
    ChevronDown,
    BarChart3,
    Palette,
    Crown,
    Plug,
    MessageSquare,
    Sliders,
    CreditCard,
    Play
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetClose,
} from "@/components/ui/sheet";
import { ThemeGalleryContent } from "@/components/dashboard/themes/ThemeGalleryContent";
import { CursorSelector } from "@/components/dashboard/profile/CursorSelector";
import { LanguageSelector } from "@/components/dashboard/shared/LanguageSelector";
import { useLanguage } from "@/components/LanguageProvider";
import { WidgetCustomizer } from "@/components/dashboard/themes/WidgetCustomizer";
import type { WidgetSettings, Product } from "@/lib/widget-types";

interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    username: string;
    isPremium?: boolean;
    isAdmin?: boolean;
    tier?: string;
    avatarUrl?: string | null;
    designTemplate?: string;
    customCursor?: string;
    widgetSettings?: WidgetSettings;
    products?: Product[];
    siteLogo?: string | null;
    widgetOrder?: string[];
}

const navItems = [
    { href: "/dashboard", labelKey: "nav.overview", icon: LayoutDashboard },
    { href: "/dashboard/analytics", labelKey: "nav.analytics", icon: BarChart3 },
    { href: "/dashboard/profile", labelKey: "nav.identity", icon: User },
    { href: "/dashboard/links", labelKey: "nav.connect", icon: Link2 },
    { href: "/dashboard/knowledge", labelKey: "nav.brain", icon: Brain },
    { href: "/dashboard/appointments", labelKey: "nav.schedule", icon: Calendar },
];

export function DashboardNav({ user }: { user: User }) {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { t } = useLanguage();
    const [isDark, setIsDark] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [themeGalleryOpen, setThemeGalleryOpen] = useState(false);
    const [widgetCustomizerOpen, setWidgetCustomizerOpen] = useState(false);

    const handleProfileClick = (e: React.MouseEvent) => {
        e.preventDefault();
        import("@capacitor/core").then(({ Capacitor }) => {
            if (Capacitor.isNativePlatform()) {
                import("@capacitor/browser").then(({ Browser }) => {
                    Browser.open({ url: `${window.location.origin}/${user.username}` });
                });
            } else {
                window.open(`/${user.username}`, "_blank");
            }
        }).catch(() => {
            window.open(`/${user.username}`, "_blank");
        });
    };

    useEffect(() => {
        const modal = searchParams.get('modal');
        if (modal === 'widgets') {
            setWidgetCustomizerOpen(true);
            // Clean up the URL
            const params = new URLSearchParams(searchParams.toString());
            params.delete('modal');
            const newPath = pathname + (params.toString() ? `?${params.toString()}` : '');
            router.replace(newPath, { scroll: false });
        }

        const isDarkMode = document.documentElement.classList.contains("dark");
        setIsDark(isDarkMode);

        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [searchParams, pathname, router]);

    const toggleTheme = () => {
        const newMode = !isDark;
        setIsDark(newMode);
        if (newMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    };

    const currentNavItems = [...navItems];
    if (user.isAdmin) {
        currentNavItems.push({ 
            href: "/dashboard/admin/analytics", 
            labelKey: "nav.adminAnalytics", 
            icon: Sparkles 
        });
    }

    const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
        <>
            {currentNavItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => mobile && setMobileOpen(false)}
                        className={`
                            group flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 relative
                            ${mobile ? 'w-full rounded-2xl p-3' : 'hover:bg-black/5 dark:hover:bg-white/10'}
                            ${isActive
                                ? "text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-500/10 shadow-sm shadow-blue-500/10"
                                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                            }
                        `}
                    >
                        <Icon className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'}`} />
                        {/* Dynamic Translation for Nav Items */}
                        <span>{t(item.labelKey)}</span>

                        {/* Active Indicator Dot (More subtle now) */}
                        {isActive && !mobile && (
                            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-600 dark:bg-blue-400 shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
                        )}
                    </Link>
                );
            })}
        </>
    );

    return (
        <>
            <header
                className={`
                sticky top-0 z-50 w-full transition-all duration-500 ease-in-out
                ${scrolled
                        ? "bg-white/50 dark:bg-black/50 backdrop-blur-2xl border-b border-zinc-200/50 dark:border-zinc-800/50 py-2"
                        : "bg-transparent border-b border-transparent py-4"
                    }
            `}
            >
                <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between">

                    {/* Logo Area */}
                    <Link href="/dashboard" className="flex items-center gap-2 group select-none">
                        <div className="relative flex items-center justify-center w-14 h-11 rounded-2xl overflow-hidden  shadow-black/5 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 p-1">
                            <img
                                src={user.siteLogo || "/logo.png"}
                                alt="Twinly Logo"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="flex flex-col leading-none max-w-0 opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 transition-all duration-500 ease-in-out overflow-hidden">
                            <span className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white whitespace-nowrap">Twinly</span>
                            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-[0.2em] ml-0.5 whitespace-nowrap">Workspace</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation (Floating Island) */}
                    <nav className={`
                        hidden lg:flex items-center p-1.5 gap-1 rounded-full border transition-all duration-500
                        ${scrolled
                            ? "bg-zinc-100/50 dark:bg-zinc-900/50 border-transparent"
                            : "bg-white/80 dark:bg-zinc-900/60 backdrop-blur-xl border-zinc-200/50 dark:border-zinc-800/50 shadow-lg shadow-zinc-200/20 dark:shadow-zinc-950/20"
                        }
                    `}>
                        <NavLinks />
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2 md:gap-3">

                        {/* Upgrade to Pro Button - More prominent */}
                        {!user.isPremium && (
                            <Link
                                href="/pricing"
                                className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-300 ring-1 ring-white/20"
                            >
                                <Crown className="w-4 h-4 fill-white/20" />
                                <span>{t("nav.upgradeToPro")}</span>
                            </Link>
                        )}

                        {/* Action Buttons Group */}
                        <div className="flex items-center p-1 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200/50 dark:border-zinc-800/50 rounded-full shadow-sm">
                            {/* Theme Gallery Button */}
                            <Dialog open={themeGalleryOpen} onOpenChange={setThemeGalleryOpen}>
                                <DialogTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-full w-9 h-9 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all"
                                    >
                                        <Palette className="w-4 h-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-5xl w-[95vw] h-[85vh] max-h-[800px] p-0 overflow-hidden bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-[2rem] shadow-2xl">
                                    <DialogHeader className="sr-only">
                                        <DialogTitle>{t("nav.themeGallery")}</DialogTitle>
                                    </DialogHeader>
                                    <ThemeGalleryContent
                                        username={user.username}
                                        isPremium={user.isPremium ?? false}
                                        tier={user.tier || "free"}
                                        currentTemplate={user.designTemplate}
                                        onClose={() => setThemeGalleryOpen(false)}
                                    />
                                </DialogContent>
                            </Dialog>

                            {/* Cursor Selector */}
                            <div className="scale-90">
                                <CursorSelector
                                    isPremium={user.isPremium ?? false}
                                    currentCursor={user.customCursor}
                                />
                            </div>

                            {/* Language Selector */}
                            <div className="scale-90">
                                <LanguageSelector />
                            </div>

                            {/* Dark/Light Toggle */}
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={toggleTheme}
                                className="rounded-full w-9 h-9 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-all"
                            >
                                {isDark ? <Sun className="w-4 h-4 hover:text-amber-400 transition-colors" /> : <Moon className="w-4 h-4 hover:text-indigo-400 transition-colors" />}
                            </Button>
                        </div>

                        {/* View Public Profile (Desktop) */}
                        <Link
                            href={`/${user.username}`}
                            target="_blank"
                            onClick={handleProfileClick}
                            className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-sm font-bold transition-all active:scale-95"
                        >
                            <span>{t("nav.viewLive")}</span>
                            <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                        </Link>

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-full hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80 transition-colors focus:outline-none ring-offset-2 focus:ring-2 ring-black/5 dark:ring-white/10 ml-1">
                                    <Avatar className="h-9 w-9 border-2 border-white dark:border-black shadow-md">
                                        <AvatarImage src={user.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-600 to-violet-600 text-white text-xs font-bold">
                                            {user.name?.charAt(0)?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-80 p-3 rounded-[2rem] border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] max-h-[calc(100vh-120px)] overflow-y-auto custom-scrollbar"
                                align="end"
                                sideOffset={12}
                            >
                                {/* User Header */}
                                <div className="flex items-center gap-4 px-4 py-4 mb-2 bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-900/50 rounded-3xl border border-zinc-100 dark:border-zinc-800/50 shadow-inner">
                                    <Avatar className="h-14 w-14 ring-4 ring-white dark:ring-zinc-800 shadow-xl">
                                        <AvatarImage src={user.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white text-xl font-bold">
                                            {user.name?.charAt(0)?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-base font-bold text-zinc-900 dark:text-white truncate">{user.name}</p>
                                        <p className="text-xs font-medium text-zinc-500 truncate mb-1.5">@{user.username}</p>
                                        {user.isPremium ? (
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 border border-amber-200/50 dark:border-amber-700/30">
                                                <Crown className="w-3 h-3 text-amber-600 dark:text-amber-500 fill-amber-600/20" />
                                                <span className="text-[10px] font-extrabold tracking-wide text-amber-700 dark:text-amber-400">PRO PLAN</span>
                                            </div>
                                        ) : (
                                            <span className="inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">Free Plan</span>
                                        )}
                                    </div>
                                </div>

                                {/* Quick Grid Actions */}
                                <div className="grid grid-cols-4 gap-2 mb-3">
                                    <a
                                        href={`/${user.username}`}
                                        onClick={handleProfileClick}
                                        className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-zinc-50 hover:bg-blue-50 dark:bg-zinc-900/50 dark:hover:bg-blue-900/20 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 group"
                                    >
                                        <ExternalLink className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
                                        <span className="text-[9px] font-bold">{t("nav.viewLive")}</span>
                                    </a>
                                    <button onClick={toggleTheme} className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-zinc-50 hover:bg-amber-50 dark:bg-zinc-900/50 dark:hover:bg-indigo-900/20 text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-indigo-400 transition-all duration-300 group">
                                        {isDark ? <Sun className="w-5 h-5 transition-transform group-hover:rotate-45" /> : <Moon className="w-5 h-5 transition-transform group-hover:-rotate-12" />}
                                        <span className="text-[9px] font-bold">{isDark ? t("nav.light") || "Light" : t("nav.dark") || "Dark"}</span>
                                    </button>
                                    <button onClick={() => setThemeGalleryOpen(true)} className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-zinc-50 hover:bg-purple-50 dark:bg-zinc-900/50 dark:hover:bg-purple-900/20 text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group">
                                        <Palette className="w-5 h-5 transition-transform group-hover:scale-110" />
                                        <span className="text-[9px] font-bold">{t("nav.themes") || "Themes"}</span>
                                    </button>
                                    <button onClick={() => setWidgetCustomizerOpen(true)} className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-zinc-50 hover:bg-pink-50 dark:bg-zinc-900/50 dark:hover:bg-pink-900/20 text-zinc-600 dark:text-zinc-400 hover:text-pink-600 dark:hover:text-pink-400 transition-all duration-300 group">
                                        <Sliders className="w-5 h-5 transition-transform group-hover:rotate-180" />
                                        <span className="text-[9px] font-bold">{t("nav.widgets") || "Widgets"}</span>
                                    </button>
                                </div>

                                <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800 my-2" />

                                {/* Menu Items List */}
                                <div className="space-y-1">
                                    {[
                                        { href: "/dashboard/profile", icon: User, color: "blue", label: t("nav.editProfile") || "Edit Profile", desc: t("nav.editProfileDesc") || "Update info" },
                                        { href: "/dashboard/settings", icon: LayoutDashboard, color: "indigo", label: t("nav.accountSettings") || "Account", desc: t("nav.accountSettingsDesc") || "Security" },
                                        { href: "/dashboard/integrations", icon: Plug, color: "emerald", label: t("nav.integrations") || "Integrations", desc: t("nav.integrationsDesc") || "Connections" },
                                        { href: "/dashboard/billing", icon: CreditCard, color: "orange", label: t("nav.billing") || "Billing", desc: t("nav.billingDesc") || "Manage plan" },
                                        { href: "/dashboard/api-keys", icon: Plug, color: "blue", label: t("nav.apiKeys") || "API Keys", desc: t("nav.apiKeysDesc") || "Manage API access" },
                                        { href: "/dashboard/api-test", icon: Play, color: "emerald", label: t("dashboard.apiTest") || "API Test", desc: t("dashboard.apiTestDesc") || "Test your API" },
                                        { href: "/dashboard/support", icon: MessageSquare, color: "violet", label: t("nav.support") || "Support", desc: t("nav.supportDesc") || "Get help" },
                                    ].map((item, idx) => (
                                        <DropdownMenuItem key={idx} asChild>
                                            <Link href={item.href} className="group flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">
                                                <div className={`p-2 rounded-xl bg-${item.color}-50 dark:bg-${item.color}-900/20 text-${item.color}-600 dark:text-${item.color}-400 group-hover:scale-110 transition-transform`}>
                                                    <item.icon className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1">
                                                    <span className="block text-sm font-semibold text-zinc-700 dark:text-zinc-200 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{item.label}</span>
                                                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{item.desc}</span>
                                                </div>
                                            </Link>
                                        </DropdownMenuItem>
                                    ))}
                                </div>

                                {!user.isPremium && (
                                    <div className="mt-3 p-1">
                                        <Link
                                            href="/pricing"
                                            className="group flex items-center gap-3 px-3 py-3 rounded-2xl bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 hover:from-indigo-500/10 hover:via-purple-500/10 hover:to-pink-500/10 border border-indigo-100 dark:border-indigo-500/20 transition-all"
                                        >
                                            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                                                <Crown className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="block text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                                                    {t("nav.upgradeToPro")}
                                                </span>
                                                <span className="text-[10px] text-zinc-500">{t("nav.upgradeToProDesc") || "Unlock everything"}</span>
                                            </div>
                                        </Link>
                                    </div>
                                )}

                                <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800 my-2" />

                                <DropdownMenuItem
                                    onClick={() => signOut({ redirectTo: "/" })}
                                    className="rounded-2xl cursor-pointer flex items-center gap-3 px-3 py-3 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all mt-1"
                                >
                                    <div className="p-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 group-hover:scale-110 transition-transform">
                                        <LogOut className="w-4 h-4" />
                                    </div>
                                    {t("nav.signOut")}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Mobile Menu Trigger */}
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild className="lg:hidden">
                                <Button variant="ghost" size="icon" className="w-11 h-11 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                    <Menu className="w-6 h-6 text-zinc-700 dark:text-zinc-300" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[320px] p-0 border-l border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-3xl">
                                <div className="flex flex-col h-full">
                                    <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                                        <span className="font-bold text-xl tracking-tight">{t("nav.menu")}</span>
                                        <SheetClose asChild>
                                            <Button variant="ghost" size="icon" className="rounded-full w-9 h-9 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                                <X className="w-5 h-5" />
                                            </Button>
                                        </SheetClose>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 space-y-1">
                                        <NavLinks mobile />
                                    </div>

                                    <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80 space-y-3 pb-8">
                                        <a
                                            href={`/${user.username}`}
                                            onClick={handleProfileClick}
                                            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black font-bold text-sm shadow-xl shadow-zinc-900/10 hover:scale-[1.02] active:scale-95 transition-all"
                                        >
                                            {t("public.common.viewPublicProfile")}
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                        <button
                                            onClick={() => signOut({ redirectTo: "/" })}
                                            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/20 active:scale-95 transition-all"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            {t("nav.signOut")}
                                        </button>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>

                    </div>
                </div>
            </header>

            {/* Widget Customizer Modal */}
            <WidgetCustomizer
                isOpen={widgetCustomizerOpen}
                onClose={() => setWidgetCustomizerOpen(false)}
                initialSettings={user.widgetSettings}
                initialProducts={user.products}
                initialOrder={user.widgetOrder}
            />
        </>
    );
} 
