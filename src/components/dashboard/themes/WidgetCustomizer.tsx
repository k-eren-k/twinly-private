"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
    X, Sliders, Eye, ShoppingBag, Heart, Music, Youtube, Instagram,
    Podcast, QrCode, FileText, Plus, Trash2, Save, Loader2, ArrowRight,
    Check, ChevronRight, Sparkles, Smartphone, GripVertical, Layout
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import type { WidgetSettings, Product } from "@/lib/widget-types";
import { defaultWidgetSettings } from "@/lib/widget-types";
import { updateWidgetSettings, updateProducts, updateWidgetOrder } from "@/app/actions/dashboard";
import { toast } from "sonner";

// --- CONSTANTS ---
const EMPTY_ARRAY: any[] = [];
const DEFAULT_SETTINGS: WidgetSettings = defaultWidgetSettings;

// --- MODERN UI COMPONENTS ---

// Grain Texture Overlay
const NoiseTexture = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 mix-blend-overlay"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
    />
);

// Modern Input Field (No border, surface style)
const ModernInput = ({ className, ...props }: React.ComponentProps<typeof Input>) => (
    <div className="group relative transition-all duration-300">
        <Input
            className={cn(
                "bg-zinc-100/50 dark:bg-zinc-900/50 border-0 rounded-xl px-4 py-6 text-base shadow-sm transition-all duration-300",
                "placeholder:text-zinc-400 focus-visible:ring-1 focus-visible:ring-blue-500/50 focus-visible:bg-white dark:focus-visible:bg-zinc-900",
                className
            )}
            {...props}
        />
        <div className="absolute bottom-0 left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500" />
    </div>
);

// Glassy Card
const GlassCard = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={cn(
        "relative overflow-hidden rounded-3xl bg-white/40 dark:bg-zinc-900/40 border border-white/50 dark:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-none backdrop-blur-xl p-6 hover:bg-white/60 dark:hover:bg-zinc-900/60 transition-colors duration-500",
        className
    )}>
        {children}
    </div>
);

// TikTok Icon
function TikTokIcon({ className = "w-5 h-5" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
        </svg>
    );
}

interface WidgetCustomizerProps {
    isOpen?: boolean;
    onClose?: () => void;
    initialSettings?: WidgetSettings;
    initialProducts?: Product[];
    initialOrder?: string[];
    isStandalone?: boolean;
}

export function WidgetCustomizer({
    isOpen = true,
    onClose,
    initialSettings = defaultWidgetSettings,
    initialProducts = [],
    initialOrder = [],
    isStandalone = false
}: WidgetCustomizerProps) {
    const { t } = useLanguage();
    const [settings, setSettings] = useState<WidgetSettings>(initialSettings || DEFAULT_SETTINGS);
    const [products, setProducts] = useState<Product[]>(initialProducts || EMPTY_ARRAY);
    const [order, setOrder] = useState<string[]>(initialOrder || []);
    const [activeTab, setActiveTab] = useState<string>('layout');
    const [isLoading, setIsLoading] = useState(!isStandalone);
    const [isSaving, setIsSaving] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [showMobileSettings, setShowMobileSettings] = useState(false);

    // Default order keys if none provided
    const defaultKeys = ['liveViewers', 'products', 'tipJar', 'spotify', 'youtube', 'instagram', 'tiktok', 'podcast', 'qrCode', 'pdfPortfolio'];

    useEffect(() => {
        if (order.length === 0) {
            setOrder(initialOrder.length > 0 ? initialOrder : defaultKeys);
        }
    }, [initialOrder]);

    // Sync only when props actually change and are different from current state
    useEffect(() => {
        if (initialSettings && JSON.stringify(initialSettings) !== JSON.stringify(settings)) {
            setSettings(initialSettings);
        }
    }, [initialSettings]);

    useEffect(() => {
        if (initialProducts && JSON.stringify(initialProducts) !== JSON.stringify(products)) {
            setProducts(initialProducts);
        }
    }, [initialProducts]);

    // Config
    const widgetConfig = [
        { key: 'layout', label: t('widgets.customizer.layout') || "Layout", icon: Layout, description: t('widgets.customizer.layoutDesc') || "Reorder your widgets on the public profile." },
        { key: 'liveViewers', label: t('widgets.customizer.liveViewers'), icon: Eye, description: t('widgets.customizer.liveViewersDesc') },
        { key: 'products', label: t('widgets.customizer.productShowcase'), icon: ShoppingBag, description: t('widgets.customizer.productShowcaseDesc') },
        { key: 'tipJar', label: t('widgets.customizer.tipJar'), icon: Heart, description: t('widgets.customizer.tipJarDesc') },
        { key: 'spotify', label: t('widgets.customizer.spotify'), icon: Music, description: t('widgets.customizer.spotifyDesc') },
        { key: 'youtube', label: t('widgets.customizer.youtube'), icon: Youtube, description: t('widgets.customizer.youtubeDesc') },
        { key: 'instagram', label: t('widgets.customizer.instagram'), icon: Instagram, description: t('widgets.customizer.instagramDesc') },
        { key: 'tiktok', label: t('widgets.customizer.tiktok'), icon: TikTokIcon, description: t('widgets.customizer.tiktokDesc') },
        { key: 'podcast', label: t('widgets.customizer.podcast'), icon: Podcast, description: t('widgets.customizer.podcastDesc') },
        { key: 'qrCode', label: t('widgets.customizer.qrCode'), icon: QrCode, description: t('widgets.customizer.qrCodeDesc') },
        { key: 'pdfPortfolio', label: t('widgets.customizer.pdfPortfolio'), icon: FileText, description: t('widgets.customizer.pdfPortfolioDesc') },
    ];

    // Real Logic
    useEffect(() => {
        if (isOpen && !isStandalone) {
            setTimeout(() => setIsLoading(false), 500);
        }
    }, [isOpen, isStandalone]);

    const updateSetting = (key: any, val: any) => {
        setSettings(prev => ({ ...prev, [key]: { ...prev[key as keyof WidgetSettings], ...val } }));
        setHasUnsavedChanges(true);
    };

    const saveSettings = async () => {
        setIsSaving(true);
        try {
            // Save widget settings
            const settingsResult = await updateWidgetSettings(settings);

            // Save order
            const orderResult = await updateWidgetOrder(order);

            // Save products if active tab is products or if we have products to save
            const productsResult = await updateProducts(products.map(p => ({
                ...p,
                price: Number(p.price) // Ensure price is a number
            })));

            if (settingsResult?.success && orderResult.success && productsResult.success) {
                toast.success(t("widgets.saveSuccess") || "Settings saved successfully!");
                setHasUnsavedChanges(false);
            } else {
                const errorMsg = !settingsResult?.success ? settingsResult?.error : (!orderResult.success ? orderResult.error : productsResult.error);
                toast.error(errorMsg || "Failed to save settings");
            }
        } catch (error) {
            console.error("Save error:", error);
            toast.error("An error occurred while saving");
        } finally {
            setIsSaving(false);
        }
    };

    const addProduct = () => {
        setProducts([...products, { id: Date.now().toString(), name: '', price: 0, currency: 'USD', buyUrl: '', order: 0, isActive: true }]);
        setHasUnsavedChanges(true);
    };

    const updateProduct = (id: string, val: any) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...val } : p));
        setHasUnsavedChanges(true);
    };

    const deleteProduct = (id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
        setHasUnsavedChanges(true);
    };

    const activeWidget = widgetConfig.find(w => w.key === activeTab);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Deep Blur Backdrop */}
                    {!isStandalone && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            onClick={onClose}
                            className="fixed inset-0 z-50 bg-zinc-950/20 backdrop-blur-2xl"
                        />
                    )}

                    {/* Main Container */}
                    <div className={cn(
                        isStandalone ? "relative w-full h-full" : "fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
                    )}>
                        <motion.div
                            initial={isStandalone ? undefined : { opacity: 0, scale: 0.9, y: 40, filter: "blur(10px)" }}
                            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                            exit={isStandalone ? undefined : { opacity: 0, scale: 0.9, y: 40, filter: "blur(10px)" }}
                            transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                            className={cn(
                                "w-full bg-white/80 dark:bg-zinc-950/80 backdrop-blur-3xl border border-white/40 dark:border-white/5 overflow-hidden flex flex-col md:flex-row relative group",
                                isStandalone ? "h-screen" : "max-w-6xl h-[80vh] max-h-[750px] rounded-[40px] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.2)] dark:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.5)]"
                            )}
                        >
                            <NoiseTexture />

                            {/* Aurora Gradient Background */}
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply dark:mix-blend-screen animate-pulse" />
                            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

                            {/* --- SIDEBAR --- */}
                            <div className={cn(
                                "w-full md:w-[320px] flex flex-col p-6 z-10 relative border-b md:border-b-0 md:border-r border-black/5 dark:border-white/5 bg-white/50 dark:bg-black/20",
                                showMobileSettings ? "hidden md:flex" : "flex"
                            )}>
                                {/* Header */}
                                <div className="flex items-center justify-between mb-8 pl-2">
                                    <div>
                                        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">{t('dashboard.links')}</h2>
                                        <p className="text-xs font-medium text-zinc-400 mt-0.5 uppercase tracking-widest">{t('widgets.customizer.controlPanel')}</p>
                                    </div>
                                    {onClose && (
                                        <button onClick={onClose} className="md:hidden p-2 bg-zinc-100 rounded-full"><X className="w-5 h-5" /></button>
                                    )}
                                </div>

                                {/* Navigation List */}
                                <div className="space-y-1 overflow-y-auto flex-1 custom-scrollbar pr-2">
                                    {widgetConfig.map((widget) => {
                                        const isActive = activeTab === widget.key;
                                        const Icon = widget.icon;
                                        return (
                                            <button
                                                key={widget.key}
                                                onClick={() => {
                                                    setActiveTab(widget.key);
                                                    setShowMobileSettings(true);
                                                }}
                                                className={cn(
                                                    "relative w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-left transition-all duration-300 group/item",
                                                    isActive ? "text-white" : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5"
                                                )}
                                            >
                                                {isActive && (
                                                    <motion.div
                                                        layoutId="activeTabBackground"
                                                        className="absolute inset-0 bg-zinc-900 dark:bg-white rounded-2xl shadow-xl shadow-zinc-900/10 dark:shadow-white/10"
                                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                    />
                                                )}

                                                <div className={cn("relative z-10 p-1.5 rounded-lg transition-colors", isActive ? "text-white dark:text-black" : "bg-transparent")}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <span className={cn("relative z-10 text-sm font-semibold transition-colors", isActive ? "text-white dark:text-zinc-900" : "")}>
                                                    {widget.label}
                                                </span>
                                                {isActive && (
                                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4 z-10">
                                                        <ChevronRight className="w-4 h-4 text-zinc-500 dark:text-zinc-400 opacity-50" />
                                                    </motion.div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* --- CONTENT AREA --- */}
                            <div className={cn(
                                "flex-1 flex flex-col relative z-0 min-w-0 bg-zinc-50/50 dark:bg-transparent",
                                !showMobileSettings ? "hidden md:flex" : "flex"
                            )}>

                                {/* Top Bar */}
                                <div className="sticky top-0 z-20 px-8 py-6 backdrop-blur-xl border-b border-black/5 dark:border-white/5 flex items-start justify-between">
                                    <div className="flex items-start gap-4">
                                        <button 
                                            onClick={() => setShowMobileSettings(false)}
                                            className="md:hidden p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                                        >
                                            <ArrowRight className="w-5 h-5 rotate-180" />
                                        </button>
                                        <motion.div
                                            key={activeTab}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4 }}
                                            className="space-y-1"
                                        >
                                            <h3 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{activeWidget?.label}</h3>
                                            <p className="text-base text-zinc-500 dark:text-zinc-400 max-w-lg leading-relaxed">{activeWidget?.description}</p>
                                        </motion.div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {activeTab !== 'layout' && (
                                            <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 rounded-full p-1.5 pl-4 pr-2 shadow-sm border border-black/5 dark:border-white/10">
                                                <span className={cn("text-xs font-bold uppercase tracking-wider transition-colors", settings[activeTab as keyof WidgetSettings]?.enabled ? "text-green-600" : "text-zinc-400")}>
                                                    {settings[activeTab as keyof WidgetSettings]?.enabled ? t('widgets.customizer.active') : t('widgets.customizer.disabled')}
                                                </span>
                                                <Switch
                                                    checked={settings[activeTab as keyof WidgetSettings]?.enabled ?? false}
                                                    onCheckedChange={(checked) => updateSetting(activeTab as keyof WidgetSettings, { enabled: checked } as any)}
                                                    className="data-[state=checked]:bg-zinc-900 dark:data-[state=checked]:bg-white"
                                                />
                                            </div>
                                        )}
                                    </div>
                                    {onClose && (
                                        <button onClick={onClose} className="hidden md:flex p-3 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                                            <X className="w-6 h-6 text-zinc-500" />
                                        </button>
                                    )}
                                </div>

                                {/* Scrollable Settings Canvas */}
                                <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pb-32">
                                    <div className="max-w-4xl mx-auto space-y-8">

                                        {/* Dynamic Content Loading */}
                                        {isLoading ? (
                                            <div className="h-64 flex flex-col items-center justify-center text-zinc-400 space-y-4">
                                                <Loader2 className="w-8 h-8 animate-spin" />
                                                <span className="text-sm font-medium animate-pulse">Syncing configuration...</span>
                                            </div>
                                        ) : (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.4, delay: 0.1 }}
                                            >
                                                {/* --- LAYOUT TAB (REORDERING) --- */}
                                                {activeTab === 'layout' && (
                                                    <div className="space-y-4">
                                                        <Reorder.Group axis="y" values={order} onReorder={(newOrder) => { setOrder(newOrder); setHasUnsavedChanges(true); }} className="space-y-3">
                                                            {order.map((key) => {
                                                                const widget = widgetConfig.find(w => w.key === key);
                                                                if (!widget) return null;
                                                                const Icon = widget.icon;
                                                                const isEnabled = settings[key as keyof WidgetSettings]?.enabled;

                                                                return (
                                                                    <Reorder.Item
                                                                        key={key}
                                                                        value={key}
                                                                        className="group/reorder"
                                                                    >
                                                                        <div className={cn(
                                                                            "flex items-center gap-4 p-5 rounded-3xl bg-white dark:bg-zinc-900/40 border transition-all duration-300",
                                                                            "hover:shadow-lg hover:bg-white dark:hover:bg-zinc-900/60",
                                                                            isEnabled ? "border-white/50 dark:border-white/10" : "border-zinc-100 dark:border-zinc-800 opacity-60"
                                                                        )}>
                                                                            <div className="cursor-grab active:cursor-grabbing text-zinc-300 dark:text-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-100 p-1">
                                                                                <GripVertical className="w-5 h-5 focus:outline-none" />
                                                                            </div>

                                                                            <div className={cn(
                                                                                "p-3 rounded-2xl shrink-0 transition-colors",
                                                                                isEnabled ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white" : "bg-zinc-50 dark:bg-zinc-900 text-zinc-400"
                                                                            )}>
                                                                                <Icon className="w-5 h-5" />
                                                                            </div>

                                                                            <div className="flex-1 min-w-0">
                                                                                <h4 className="font-bold text-zinc-900 dark:text-white truncate">{widget.label}</h4>
                                                                                <p className="text-xs text-zinc-500 truncate">{widget.description}</p>
                                                                            </div>

                                                                            <div className={cn(
                                                                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                                                                isEnabled ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                                                                            )}>
                                                                                {isEnabled ? t('widgets.customizer.active') : t('widgets.customizer.disabled')}
                                                                            </div>
                                                                        </div>
                                                                    </Reorder.Item>
                                                                );
                                                            })}
                                                        </Reorder.Group>
                                                    </div>
                                                )}
                                                {/* --- LIVE VIEWERS WIDGET --- */}
                                                {activeTab === 'liveViewers' && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <GlassCard className="col-span-full flex items-center gap-6 bg-gradient-to-br from-emerald-50/50 to-white/50 dark:from-emerald-900/10 dark:to-zinc-900/50">
                                                            <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                                                <Eye className="w-8 h-8" />
                                                            </div>
                                                            <div>
                                                                <h4 className="text-lg font-bold text-zinc-900 dark:text-white">Smart Tracking</h4>
                                                                <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                                                                    Automatically detects live viewers from your connected stream source. No manual configuration needed.
                                                                </p>
                                                            </div>
                                                        </GlassCard>
                                                    </div>
                                                )}

                                                {/* --- PRODUCTS WIDGET --- */}
                                                {activeTab === 'products' && (
                                                    <div className="space-y-8">
                                                        <section>
                                                            <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.displayLayout')}</Label>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                {['grid', 'carousel'].map((layout) => (
                                                                    <button
                                                                        key={layout}
                                                                        onClick={() => updateSetting('products', { layout: layout as 'grid' | 'carousel' })}
                                                                        className={cn(
                                                                            "group relative overflow-hidden p-6 rounded-3xl border text-left transition-all duration-300",
                                                                            settings.products.layout === layout
                                                                                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent shadow-xl"
                                                                                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300"
                                                                        )}
                                                                    >
                                                                        <div className="flex items-center justify-between mb-2">
                                                                            <span className="text-lg font-bold capitalize">{t(`widgets.customizer.${layout}`)}</span>
                                                                            {settings.products.layout === layout && <Check className="w-5 h-5" />}
                                                                        </div>
                                                                        <div className="flex gap-2 opacity-50">
                                                                            <div className="w-8 h-8 rounded-lg bg-current" />
                                                                            <div className="w-8 h-8 rounded-lg bg-current" />
                                                                        </div>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </section>

                                                        <section>
                                                            <div className="flex items-center justify-between mb-6">
                                                                <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold">{t('widgets.customizer.inventory')}</Label>
                                                                <Button onClick={addProduct} variant="outline" className="rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                                                    <Plus className="w-4 h-4 mr-2" /> {t('widgets.customizer.addProduct')}
                                                                </Button>
                                                            </div>

                                                            <div className="space-y-4">
                                                                {products.map((product) => (
                                                                    <GlassCard key={product.id} className="p-0 overflow-visible group">
                                                                        <div className="p-6 space-y-6">
                                                                            <div className="flex items-start justify-between gap-4">
                                                                                <div className="flex-1">
                                                                                    <Label className="text-xs text-zinc-400 font-semibold mb-2 block">{t('widgets.customizer.productName')}</Label>
                                                                                    <ModernInput
                                                                                        value={product.name}
                                                                                        onChange={(e) => updateProduct(product.id, { name: e.target.value })}
                                                                                        placeholder="E.g. Digital Planner 2024"
                                                                                        className="text-lg font-semibold bg-zinc-50 dark:bg-black/20"
                                                                                    />
                                                                                </div>
                                                                                <button
                                                                                    onClick={() => deleteProduct(product.id)}
                                                                                    className="p-3 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors mt-6"
                                                                                >
                                                                                    <Trash2 className="w-5 h-5" />
                                                                                </button>
                                                                            </div>

                                                                            <div className="grid grid-cols-2 gap-6">
                                                                                <div>
                                                                                    <Label className="text-xs text-zinc-400 font-semibold mb-2 block">{t('widgets.customizer.price')}</Label>
                                                                                    <ModernInput
                                                                                        type="number"
                                                                                        value={product.price}
                                                                                        onChange={(e) => updateProduct(product.id, { price: parseFloat(e.target.value) })}
                                                                                    />
                                                                                </div>
                                                                                <div>
                                                                                    <Label className="text-xs text-zinc-400 font-semibold mb-2 block">{t('widgets.customizer.currency')}</Label>
                                                                                    <ModernInput
                                                                                        value={product.currency}
                                                                                        onChange={(e) => updateProduct(product.id, { currency: e.target.value })}
                                                                                    />
                                                                                </div>
                                                                            </div>

                                                                            <div>
                                                                                <Label className="text-xs text-zinc-400 font-semibold mb-2 block">{t('widgets.customizer.purchaseLink')}</Label>
                                                                                <ModernInput
                                                                                    value={product.buyUrl}
                                                                                    onChange={(e) => updateProduct(product.id, { buyUrl: e.target.value })}
                                                                                    placeholder="https://..."
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </GlassCard>
                                                                ))}
                                                            </div>
                                                        </section>
                                                    </div>
                                                )}

                                                {/* --- YOUTUBE WIDGET --- */}
                                                {activeTab === 'youtube' && (
                                                    <div className="space-y-6">
                                                        <GlassCard className="flex flex-col items-center justify-center py-12 text-center">
                                                            <div className="w-20 h-20 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center text-red-600 mb-6">
                                                                <Youtube className="w-10 h-10" />
                                                            </div>
                                                            <div className="w-full max-w-lg space-y-4">
                                                                <div>
                                                                    <Label className="text-zinc-500 font-medium mb-2 block">{t('widgets.customizer.videoUrl')}</Label>
                                                                    <ModernInput
                                                                        value={settings.youtube.videoId}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            let videoId = val;
                                                                            if (val.includes('v=')) videoId = val.split('v=')[1].split('&')[0];
                                                                            else if (val.includes('youtu.be/')) videoId = val.split('youtu.be/')[1].split('?')[0];

                                                                            updateSetting('youtube', { videoId });
                                                                        }}
                                                                        placeholder="https://www.youtube.com/watch?v=..."
                                                                        className="text-center"
                                                                    />
                                                                </div>
                                                                <p className="text-sm text-zinc-400">
                                                                    {t('widgets.customizer.youtubeHelp')}
                                                                </p>

                                                                {settings.youtube.videoId && (
                                                                    <div className="pt-4 mt-4 border-t border-black/5 dark:border-white/5 w-full">
                                                                        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black/10 dark:bg-white/5 flex items-center justify-center relative group">
                                                                            <img
                                                                                src={`https://img.youtube.com/vi/${settings.youtube.videoId}/maxresdefault.jpg`}
                                                                                alt="Thumbnail Preview"
                                                                                className="w-full h-full object-cover"
                                                                                onError={(e) => {
                                                                                    (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${settings.youtube.videoId}/hqdefault.jpg`;
                                                                                }}
                                                                            />
                                                                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                                                                <Youtube className="w-12 h-12 text-white opacity-80" />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </GlassCard>
                                                    </div>
                                                )}

                                                {/* --- SOCIAL WIDGETS (Generic) --- */}
                                                {(activeTab === 'instagram' || activeTab === 'tiktok') && (
                                                    <GlassCard className="flex flex-col items-center justify-center py-16 text-center">
                                                        <div className="w-24 h-24 rounded-[32px] bg-gradient-to-tr from-zinc-100 to-white dark:from-zinc-800 dark:to-zinc-900 shadow-2xl flex items-center justify-center mb-8 border border-white/20">
                                                            {activeTab === 'instagram'
                                                                ? <Instagram className="w-12 h-12 text-pink-500" />
                                                                : <TikTokIcon className="w-12 h-12 text-zinc-900 dark:text-white" />
                                                            }
                                                        </div>
                                                        <div className="w-full max-w-md space-y-2">
                                                            <Label className="text-zinc-500 font-medium">{t('widgets.customizer.username')}</Label>
                                                            <div className="relative group">
                                                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-xl transition-colors group-focus-within:text-blue-500">@</span>
                                                                <Input
                                                                    value={activeTab === 'instagram' ? settings.instagram.username : settings.tiktok.username}
                                                                    onChange={(e) => updateSetting(activeTab as any, { username: e.target.value })}
                                                                    className="pl-12 text-center text-2xl font-bold h-20 rounded-2xl border-2 border-zinc-100 dark:border-zinc-800 bg-transparent focus-visible:border-blue-500 focus-visible:ring-0 transition-all"
                                                                    placeholder="username"
                                                                />
                                                            </div>
                                                            <p className="text-sm text-zinc-400 pt-4">
                                                                {t('widgets.customizer.socialHelp')}
                                                            </p>
                                                        </div>
                                                    </GlassCard>
                                                )}

                                                {/* --- TIP JAR --- */}
                                                {activeTab === 'tipJar' && (
                                                    <div className="space-y-6">
                                                        <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.paymentGateways')}</Label>
                                                        {['kofi', 'buymeacoffee', 'paypal', 'stripe'].map((method) => (
                                                            <div key={method} className="flex items-center gap-4 group">
                                                                <div className="w-32 text-sm font-bold capitalize text-zinc-600 dark:text-zinc-300">
                                                                    {method}
                                                                </div>
                                                                <ModernInput
                                                                    value={settings.tipJar.methods.find(m => m.type === method)?.url || ''}
                                                                    onChange={(e) => {
                                                                        const methods = [...settings.tipJar.methods.filter(m => m.type !== method)];
                                                                        if (e.target.value) methods.push({ type: method as any, url: e.target.value });
                                                                        updateSetting('tipJar', { methods });
                                                                    }}
                                                                    placeholder={`https://${method}.com/...`}
                                                                    className="flex-1"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* --- SPOTIFY --- */}
                                                {activeTab === 'spotify' && (
                                                    <div className="space-y-6">
                                                        <GlassCard className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{t('widgets.customizer.nowPlayingStatus')}</h4>
                                                                <p className="text-zinc-500 dark:text-zinc-400 mt-1">{t('widgets.customizer.nowPlayingDesc')}</p>
                                                            </div>
                                                            <Switch
                                                                checked={settings.spotify.showNowPlaying}
                                                                onCheckedChange={(checked) => updateSetting('spotify', { showNowPlaying: checked })}
                                                            />
                                                        </GlassCard>
                                                    </div>
                                                )}

                                                {/* --- PODCAST --- */}
                                                {activeTab === 'podcast' && (
                                                    <div className="space-y-6">
                                                        <section>
                                                            <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.platform')}</Label>
                                                            <div className="grid grid-cols-3 gap-4">
                                                                {(['spotify', 'apple', 'rss'] as const).map((platform) => (
                                                                    <button
                                                                        key={platform}
                                                                        onClick={() => updateSetting('podcast', { platform })}
                                                                        className={cn(
                                                                            "p-4 rounded-2xl border transition-all",
                                                                            settings.podcast.platform === platform
                                                                                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent shadow-lg"
                                                                                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300"
                                                                        )}
                                                                    >
                                                                        <span className="font-bold capitalize">{platform}</span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </section>
                                                        <section>
                                                            <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.feedUrl')}</Label>
                                                            <ModernInput
                                                                value={settings.podcast.feedUrl}
                                                                onChange={(e) => updateSetting('podcast', { feedUrl: e.target.value })}
                                                                placeholder="https://..."
                                                            />
                                                        </section>
                                                    </div>
                                                )}

                                                {/* --- QR CODE --- */}
                                                {activeTab === 'qrCode' && (
                                                    <div className="space-y-6">
                                                        <GlassCard className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{t('widgets.customizer.showOnProfile')}</h4>
                                                                <p className="text-zinc-500 dark:text-zinc-400 mt-1">{t('widgets.customizer.showOnProfileDesc')}</p>
                                                            </div>
                                                            <Switch
                                                                checked={settings.qrCode.showOnProfile}
                                                                onCheckedChange={(checked) => updateSetting('qrCode', { showOnProfile: checked })}
                                                            />
                                                        </GlassCard>

                                                        <div className="grid grid-cols-2 gap-6">
                                                            <div>
                                                                <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.foregroundColor')}</Label>
                                                                <div className="flex gap-4 items-center">
                                                                    <Input
                                                                        type="color"
                                                                        value={settings.qrCode.foregroundColor}
                                                                        onChange={(e) => updateSetting('qrCode', { foregroundColor: e.target.value })}
                                                                        className="w-12 h-12 p-1 rounded-lg border-0 cursor-pointer"
                                                                    />
                                                                    <ModernInput
                                                                        value={settings.qrCode.foregroundColor}
                                                                        onChange={(e) => updateSetting('qrCode', { foregroundColor: e.target.value })}
                                                                        className="flex-1"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold mb-4 block">{t('widgets.customizer.backgroundColor')}</Label>
                                                                <div className="flex gap-4 items-center">
                                                                    <Input
                                                                        type="color"
                                                                        value={settings.qrCode.backgroundColor}
                                                                        onChange={(e) => updateSetting('qrCode', { backgroundColor: e.target.value })}
                                                                        className="w-12 h-12 p-1 rounded-lg border-0 cursor-pointer"
                                                                    />
                                                                    <ModernInput
                                                                        value={settings.qrCode.backgroundColor}
                                                                        onChange={(e) => updateSetting('qrCode', { backgroundColor: e.target.value })}
                                                                        className="flex-1"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* --- PDF PORTFOLIO --- */}
                                                {activeTab === 'pdfPortfolio' && (
                                                    <div className="space-y-6">
                                                        <div className="flex items-center justify-between mb-6">
                                                            <Label className="text-sm text-zinc-500 uppercase tracking-widest font-bold">{t('widgets.customizer.files')}</Label>
                                                            <Button
                                                                onClick={() => {
                                                                    const files = [...settings.pdfPortfolio.files, { name: '', url: '' }];
                                                                    updateSetting('pdfPortfolio', { files });
                                                                }}
                                                                variant="outline"
                                                                className="rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" /> {t('widgets.customizer.addDocument')}
                                                            </Button>
                                                        </div>

                                                        <div className="space-y-4">
                                                            {settings.pdfPortfolio.files.map((file, idx) => (
                                                                <GlassCard key={idx} className="flex items-start gap-4">
                                                                    <div className="flex-1 space-y-4">
                                                                        <ModernInput
                                                                            value={file.name}
                                                                            onChange={(e) => {
                                                                                const files = [...settings.pdfPortfolio.files];
                                                                                files[idx].name = e.target.value;
                                                                                updateSetting('pdfPortfolio', { files });
                                                                            }}
                                                                            placeholder={t('widgets.customizer.documentName')}
                                                                            className="font-bold"
                                                                        />
                                                                        <ModernInput
                                                                            value={file.url}
                                                                            onChange={(e) => {
                                                                                const files = [...settings.pdfPortfolio.files];
                                                                                files[idx].url = e.target.value;
                                                                                updateSetting('pdfPortfolio', { files });
                                                                            }}
                                                                            placeholder={t('widgets.customizer.documentUrl')}
                                                                        />
                                                                    </div>
                                                                    <button
                                                                        onClick={() => {
                                                                            const files = settings.pdfPortfolio.files.filter((_, i) => i !== idx);
                                                                            updateSetting('pdfPortfolio', { files });
                                                                        }}
                                                                        className="p-3 text-zinc-400 hover:text-red-500 transition-colors mt-2"
                                                                    >
                                                                        <Trash2 className="w-5 h-5" />
                                                                    </button>
                                                                </GlassCard>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <AnimatePresence>
                                {hasUnsavedChanges && (
                                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30">
                                        <motion.div
                                            initial={{ y: 20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            exit={{ y: 20, opacity: 0 }}
                                            className="flex items-center gap-2 p-2 pr-2 pl-6 bg-zinc-900/90 dark:bg-white/90 backdrop-blur-xl rounded-full shadow-2xl border border-white/10 dark:border-zinc-900/10 text-white dark:text-zinc-900"
                                        >
                                            <span className="text-sm font-medium mr-4">
                                                {isSaving ? t('widgets.customizer.saving') : t('widgets.customizer.unsavedChanges')}
                                            </span>
                                            {onClose && !isStandalone && (
                                                <Button
                                                    variant="ghost"
                                                    onClick={onClose}
                                                    className="h-10 rounded-full hover:bg-white/10 dark:hover:bg-black/5 text-current"
                                                >
                                                    {t('widgets.customizer.cancel')}
                                                </Button>
                                            )}
                                            <Button
                                                onClick={saveSettings}
                                                disabled={isSaving}
                                                className="h-10 px-6 rounded-full bg-white text-black hover:bg-zinc-200 dark:bg-black dark:text-white dark:hover:bg-zinc-800 font-bold transition-all hover:scale-105 active:scale-95"
                                            >
                                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                                {t('widgets.customizer.saveChanges') || "Save Changes"}
                                            </Button>
                                        </motion.div>
                                    </div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
