"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
    Palette, Eye, Save, Undo, Download, Upload,
    Sun, Moon, Type, Layout, Sparkles, Check,
    Copy, ArrowLeft, Monitor, Smartphone, Shuffle,
    RefreshCw, Code, Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useLanguage, LanguageProvider } from "@/components/LanguageProvider";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- TYPES ---
interface ThemeConfig {
    name: string;
    // Colors
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    cardBackground: string;
    textColor: string;
    mutedColor: string;
    // Typography
    fontFamily: string;
    headingFont: string;
    fontSize: number;
    lineHeight: number;
    // Layout
    borderRadius: number;
    cardPadding: number;
    spacing: number;
    // Effects
    glassmorphism: boolean;
}

// --- DEFAULTS ---
const defaultTheme: ThemeConfig = {
    name: "Modern Dark",
    primaryColor: "#6366f1",
    secondaryColor: "#8b5cf6",
    accentColor: "#06b6d4",
    backgroundColor: "#09090b",
    cardBackground: "#18181b",
    textColor: "#fafafa",
    mutedColor: "#71717a",
    fontFamily: "Inter",
    headingFont: "Inter",
    fontSize: 16,
    lineHeight: 1.6,
    borderRadius: 16,
    cardPadding: 24,
    spacing: 16,
    glassmorphism: true,
};

const fontOptions = ["Inter", "Roboto", "Poppins", "Outfit", "Space Grotesk", "Plus Jakarta Sans", "DM Sans", "Manrope"];

// --- COMPONENTS ---

const getContrastColor = (hexcolor: string) => {
    hexcolor = hexcolor.replace("#", "");
    var r = parseInt(hexcolor.substr(0, 2), 16);
    var g = parseInt(hexcolor.substr(2, 2), 16);
    var b = parseInt(hexcolor.substr(4, 2), 16);
    var yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? 'black' : 'white';
}

function ColorPickerInput({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) {
    return (
        <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors group">
            <Label className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">{label}</Label>
            <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-zinc-500 uppercase">{value}</span>
                <div className="relative w-8 h-8 rounded-full overflow-hidden shadow-inner ring-1 ring-white/10">
                    <input
                        type="color"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="absolute inset-0 w-[150%] h-[150%] -top-[25%] -left-[25%] cursor-pointer opacity-0 z-10"
                    />
                    <div
                        className="absolute inset-0 w-full h-full"
                        style={{ backgroundColor: value }}
                    />
                </div>
            </div>
        </div>
    );
}

function ThemeBuilderContent() {
    const { t } = useLanguage();
    const [theme, setTheme] = useState<ThemeConfig>(defaultTheme);
    const [activeTab, setActiveTab] = useState<"colors" | "typography" | "interface">("colors");
    const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("mobile");
    const [copied, setCopied] = useState(false);

    // History Management
    const [history, setHistory] = useState<ThemeConfig[]>([defaultTheme]);
    const [historyIndex, setHistoryIndex] = useState(0);

    const presetThemes: ThemeConfig[] = [
        { ...defaultTheme, name: t("public.themeBuilder.presets.modernDark") || "Modern Dark" },
        { ...defaultTheme, name: t("public.themeBuilder.presets.midnightPurple") || "Midnight Purple", primaryColor: "#8b5cf6", secondaryColor: "#a855f7", accentColor: "#d946ef" },
        { ...defaultTheme, name: t("public.themeBuilder.presets.oceanBlue") || "Ocean Blue", primaryColor: "#3b82f6", secondaryColor: "#0ea5e9", accentColor: "#06b6d4", backgroundColor: "#0f172a", cardBackground: "#1e293b" },
        { ...defaultTheme, name: t("public.themeBuilder.presets.forest") || "Forest", primaryColor: "#10b981", secondaryColor: "#059669", accentColor: "#34d399", backgroundColor: "#022c22", cardBackground: "#064e3b" },
        { ...defaultTheme, name: t("public.themeBuilder.presets.sunset") || "Sunset", primaryColor: "#f97316", secondaryColor: "#ef4444", accentColor: "#eab308", backgroundColor: "#2a1205", cardBackground: "#431407" },
        { ...defaultTheme, name: t("public.themeBuilder.presets.cleanLight") || "Clean Light", primaryColor: "#2563eb", secondaryColor: "#4f46e5", accentColor: "#0ea5e9", backgroundColor: "#ffffff", cardBackground: "#f4f4f5", textColor: "#18181b", mutedColor: "#71717a" },
    ];

    const updateTheme = (updates: Partial<ThemeConfig>) => {
        const newTheme = { ...theme, ...updates };
        setTheme(newTheme);
        const newHistory = [...history.slice(0, historyIndex + 1), newTheme];
        if (newHistory.length > 20) newHistory.shift();
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const undo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            setTheme(history[historyIndex - 1]);
        }
    };

    const randomizeTheme = () => {
        const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        updateTheme({
            primaryColor: randomColor(),
            secondaryColor: randomColor(),
            accentColor: randomColor(),
            borderRadius: Math.floor(Math.random() * 24) + 4,
        });
    };

    const generateCSS = (t_config: ThemeConfig) => {
        return `:root {
  --primary: ${t_config.primaryColor};
  --secondary: ${t_config.secondaryColor};
  --accent: ${t_config.accentColor};
  --background: ${t_config.backgroundColor};
  --card: ${t_config.cardBackground};
  --text: ${t_config.textColor};
  --font-main: "${t_config.fontFamily}";
  --radius: ${t_config.borderRadius}px;
  --spacing: ${t_config.spacing}px;
}`;
    };

    const copyCSS = () => {
        navigator.clipboard.writeText(generateCSS(theme));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const exportJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(theme, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${theme.name.toLowerCase().replace(/\s/g, '-')}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    return (
        <div className="min-h-screen bg-background text-zinc-100 selection:bg-indigo-500/30">
            <PublicNavbar />

            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full" />
            </div>

            <div className="relative pt-28 pb-12 px-4 container mx-auto max-w-[1600px]">

                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Link href="/dashboard" className="p-2 rounded-full hover:bg-zinc-900 transition-colors">
                                <ArrowLeft className="w-5 h-5 text-zinc-500" />
                            </Link>
                            <h1 className="text-3xl font-bold tracking-tight">{t("public.themeBuilder.title") || "Design Studio"}</h1>
                        </div>
                        <p className="text-zinc-400 pl-12">{t("public.themeBuilder.subtitle") || "Craft your digital twin's unique aesthetic."}</p>
                    </div>

                    <div className="flex items-center gap-3 pl-12 md:pl-0">
                        <Button variant="outline" size="sm" onClick={undo} disabled={historyIndex === 0} className="border-zinc-800 bg-zinc-900/50">
                            <Undo className="w-4 h-4 mr-2" /> {t("public.themeBuilder.undo") || "Undo"}
                        </Button>
                        <Button variant="outline" size="sm" onClick={randomizeTheme} className="border-zinc-800 bg-zinc-900/50">
                            <Shuffle className="w-4 h-4 mr-2" /> {t("public.themeBuilder.shuffle") || "Shuffle"}
                        </Button>
                        <div className="h-6 w-px bg-zinc-800 mx-2" />
                        <Button variant="outline" size="sm" onClick={copyCSS} className="border-zinc-800 bg-zinc-900/50">
                            {copied ? <Check className="w-4 h-4 mr-2 text-emerald-500" /> : <Code className="w-4 h-4 mr-2" />}
                            {copied ? t("public.themeBuilder.copied") || "Copied" : t("public.themeBuilder.copyCss") || "Copy CSS"}
                        </Button>
                        <Button size="sm" onClick={exportJSON} className="bg-indigo-600 hover:bg-indigo-500 text-[#0B0B0C] border-0">
                            <Download className="w-4 h-4 mr-2" /> {t("public.themeBuilder.export") || "Export"}
                        </Button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-[calc(100vh-200px)]">

                    <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-y-auto pr-2 pb-20 no-scrollbar">

                        <div className="grid grid-cols-5 gap-2">
                            {presetThemes.map((preset) => (
                                <button
                                    key={preset.name}
                                    onClick={() => updateTheme(preset)}
                                    className="group relative aspect-square rounded-xl border border-zinc-800 overflow-hidden hover:ring-2 ring-indigo-500 transition-all"
                                    title={preset.name}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/50 z-10" />
                                    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${preset.primaryColor}, ${preset.secondaryColor})` }} />
                                    {theme.name === preset.name && (
                                        <div className="absolute inset-0 z-20 flex items-center justify-center">
                                            <div className="bg-white text-black rounded-full p-1">
                                                <Check className="w-3 h-3" />
                                            </div>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="flex p-1 bg-zinc-900/50 rounded-xl border border-zinc-800 backdrop-blur-sm">
                            {(["colors", "typography", "interface"] as const).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={cn(
                                        "flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all",
                                        activeTab === tab
                                            ? "bg-zinc-800 text-white shadow-sm"
                                            : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                                    )}
                                >
                                    {t(`public.themeBuilder.tabs.${tab}`) || tab}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-6">
                            {activeTab === "colors" && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                                    <div className="space-y-3">
                                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">{t("public.themeBuilder.colors.brand") || "Brand Colors"}</h3>
                                        <ColorPickerInput label={t("public.themeBuilder.colors.primary") || "Primary"} value={theme.primaryColor} onChange={(v) => updateTheme({ primaryColor: v })} />
                                        <ColorPickerInput label={t("public.themeBuilder.colors.secondary") || "Secondary"} value={theme.secondaryColor} onChange={(v) => updateTheme({ secondaryColor: v })} />
                                        <ColorPickerInput label={t("public.themeBuilder.colors.accent") || "Accent"} value={theme.accentColor} onChange={(v) => updateTheme({ accentColor: v })} />
                                    </div>
                                    <div className="space-y-3 pt-4 border-t border-zinc-900">
                                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">{t("public.themeBuilder.colors.base") || "Base Colors"}</h3>
                                        <ColorPickerInput label={t("public.themeBuilder.colors.background") || "Background"} value={theme.backgroundColor} onChange={(v) => updateTheme({ backgroundColor: v })} />
                                        <ColorPickerInput label={t("public.themeBuilder.colors.surface") || "Surface"} value={theme.cardBackground} onChange={(v) => updateTheme({ cardBackground: v })} />
                                        <ColorPickerInput label={t("public.themeBuilder.colors.textMain") || "Text Main"} value={theme.textColor} onChange={(v) => updateTheme({ textColor: v })} />
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === "typography" && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                                    <div className="space-y-4">
                                        <Label>{t("public.themeBuilder.typography.fontFamily") || "Font Family"}</Label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {fontOptions.map(font => (
                                                <button
                                                    key={font}
                                                    onClick={() => updateTheme({ fontFamily: font })}
                                                    className={cn(
                                                        "px-3 py-3 text-sm border rounded-lg text-left transition-all",
                                                        theme.fontFamily === font
                                                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                                                            : "border-zinc-800 hover:border-zinc-700 text-zinc-400"
                                                    )}
                                                    style={{ fontFamily: font }}
                                                >
                                                    {font}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <Label>{t("public.themeBuilder.typography.baseSize") || "Base Size"}</Label>
                                            <span className="text-xs text-zinc-500">{theme.fontSize}px</span>
                                        </div>
                                        <Slider
                                            value={[theme.fontSize]}
                                            onValueChange={([v]) => updateTheme({ fontSize: v })}
                                            min={12} max={20} step={1}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === "interface" && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <Label>{t("public.themeBuilder.interface.borderRadius") || "Border Radius"}</Label>
                                            <span className="text-xs text-zinc-500">{theme.borderRadius}px</span>
                                        </div>
                                        <Slider
                                            value={[theme.borderRadius]}
                                            onValueChange={([v]) => updateTheme({ borderRadius: v })}
                                            min={0} max={32} step={2}
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <Label>{t("public.themeBuilder.interface.spacing") || "Spacing / Padding"}</Label>
                                            <span className="text-xs text-zinc-500">{theme.cardPadding}px</span>
                                        </div>
                                        <Slider
                                            value={[theme.cardPadding]}
                                            onValueChange={([v]) => updateTheme({ cardPadding: v })}
                                            min={12} max={48} step={4}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                                        <div className="flex items-center gap-3">
                                            <Sparkles className="w-5 h-5 text-yellow-500" />
                                            <div>
                                                <div className="font-medium text-sm">{t("public.themeBuilder.interface.glassmorphism") || "Glassmorphism"}</div>
                                                <div className="text-xs text-zinc-500">{t("public.themeBuilder.interface.glassmorphismDesc") || "Enable blur effects"}</div>
                                            </div>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={theme.glassmorphism}
                                            onChange={(e) => updateTheme({ glassmorphism: e.target.checked })}
                                            className="w-5 h-5 rounded border-zinc-700 bg-zinc-800 text-indigo-600 focus:ring-indigo-500"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-8 h-full flex flex-col">
                        <div className="flex justify-center mb-6">
                            <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-full border border-zinc-800">
                                <button
                                    onClick={() => setPreviewMode("mobile")}
                                    className={cn("p-2 rounded-full transition-all", previewMode === "mobile" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300")}
                                >
                                    <Smartphone className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => setPreviewMode("desktop")}
                                    className={cn("p-2 rounded-full transition-all", previewMode === "desktop" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300")}
                                >
                                    <Monitor className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 flex items-center justify-center p-8 rounded-[3rem] bg-zinc-900/50 border border-zinc-800/50 overflow-hidden relative">
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px]" />

                            <motion.div
                                layout
                                className={cn(
                                    "relative bg-black transition-all duration-500 overflow-hidden shadow-2xl",
                                    previewMode === "mobile"
                                        ? "w-[375px] h-[720px] rounded-[3rem] border-[8px] border-zinc-800"
                                        : "w-full h-full rounded-xl border border-zinc-800"
                                )}
                                style={{
                                    backgroundColor: theme.backgroundColor,
                                    fontFamily: theme.fontFamily,
                                }}
                            >
                                <div
                                    className="h-full overflow-y-auto no-scrollbar relative z-10"
                                    style={{ color: theme.textColor }}
                                >
                                    <div className="p-6 space-y-8">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div
                                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
                                                    style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                                                >
                                                    JD
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg leading-none">John Doe</h3>
                                                    <p style={{ color: theme.mutedColor }} className="text-xs mt-1">{t("public.themeBuilder.preview.role") || "Product Designer"}</p>
                                                </div>
                                            </div>
                                            <button
                                                className="w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95"
                                                style={{ backgroundColor: theme.cardBackground }}
                                            >
                                                <Share2 className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div
                                            className="p-6 rounded-2xl relative overflow-hidden"
                                            style={{
                                                borderRadius: theme.borderRadius,
                                                background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                                                color: getContrastColor(theme.primaryColor)
                                            }}
                                        >
                                            <div className="relative z-10">
                                                <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase mb-4">{t("public.themeBuilder.preview.status") || "Available for work"}</span>
                                                <h2 className="text-2xl font-bold mb-2">{t("public.themeBuilder.preview.headline") || "Building digital experiences"}</h2>
                                                <p className="opacity-80 text-sm mb-6">{t("public.themeBuilder.preview.bio") || "Specialized in UI/UX and React development."}</p>
                                                <button
                                                    className="px-6 py-3 rounded-xl bg-white text-black font-bold text-sm shadow-xl active:scale-95 transition-transform"
                                                    style={{ borderRadius: theme.borderRadius }}
                                                >
                                                    {t("public.themeBuilder.preview.cta") || "Contact Me"}
                                                </button>
                                            </div>
                                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                                        </div>

                                        <div className="flex gap-4">
                                            {[
                                                { label: t("public.themeBuilder.preview.projects") || "Projects", val: "124" },
                                                { label: t("public.themeBuilder.preview.experience") || "Experience", val: "5y" },
                                                { label: t("public.themeBuilder.preview.clients") || "Clients", val: "40+" }
                                            ].map((stat) => (
                                                <div
                                                    key={stat.label}
                                                    className="flex-1 p-4 rounded-2xl text-center border transition-all hover:-translate-y-1"
                                                    style={{
                                                        backgroundColor: theme.glassmorphism ? `${theme.cardBackground}80` : theme.cardBackground,
                                                        borderColor: `${theme.mutedColor}20`,
                                                        borderRadius: theme.borderRadius,
                                                        backdropFilter: theme.glassmorphism ? "blur(12px)" : "none"
                                                    }}
                                                >
                                                    <div className="text-xl font-bold mb-1" style={{ color: theme.accentColor }}>{stat.val}</div>
                                                    <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.mutedColor }}>{stat.label}</div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-sm font-bold uppercase tracking-widest" style={{ color: theme.mutedColor }}>{t("public.themeBuilder.preview.recentWork") || "Recent Work"}</h4>
                                            {[1, 2, 3].map((i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-4 p-4 rounded-2xl border transition-all hover:bg-white/5 cursor-pointer group"
                                                    style={{
                                                        backgroundColor: theme.cardBackground,
                                                        borderColor: `${theme.mutedColor}10`,
                                                        borderRadius: theme.borderRadius,
                                                        padding: theme.cardPadding
                                                    }}
                                                >
                                                    <div
                                                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                                                        style={{ backgroundColor: `${theme.secondaryColor}20`, color: theme.secondaryColor }}
                                                    >
                                                        <Layout className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h5 className="font-bold text-sm">{(t("public.themeBuilder.preview.projectAlpha") || "Project Alpha") + " " + i}</h5>
                                                        <p className="text-xs mt-1" style={{ color: theme.mutedColor }}>{t("public.themeBuilder.preview.projectDesc") || "E-commerce Redesign"}</p>
                                                    </div>
                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: theme.primaryColor }}>
                                                        →
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {previewMode === "mobile" && (
                                    <>
                                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-xl z-20" />
                                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full z-20" />
                                    </>
                                )}
                            </motion.div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default function ThemeBuilderPage() {
    return (
        <LanguageProvider>
            <ThemeBuilderContent />
        </LanguageProvider>
    );
}
