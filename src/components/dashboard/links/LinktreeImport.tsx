"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Link2,
    Loader2,
    Check,
    X,
    Plus,
    ExternalLink,
    Instagram,
    Twitter,
    Youtube,
    Github,
    Linkedin,
    Music,
    Globe,
    Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";

interface ImportedLink {
    title: string;
    url: string;
    icon?: string;
    selected: boolean;
}

interface LinktreeImportProps {
    onLinksImported: (links: { title: string; url: string; icon: string }[]) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
    instagram: <Instagram className="w-4 h-4" />,
    twitter: <Twitter className="w-4 h-4" />,
    youtube: <Youtube className="w-4 h-4" />,
    github: <Github className="w-4 h-4" />,
    linkedin: <Linkedin className="w-4 h-4" />,
    spotify: <Music className="w-4 h-4" />,
    globe: <Globe className="w-4 h-4" />,
};

export function LinktreeImport({ onLinksImported }: LinktreeImportProps) {
    const { t } = useLanguage();
    const [username, setUsername] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [importedLinks, setImportedLinks] = useState<ImportedLink[]>([]);
    const [profileName, setProfileName] = useState<string | null>(null);

    const handleImport = async () => {
        if (!username.trim()) {
            toast.error(t("links.enterUsernameError"));
            return;
        }

        setIsLoading(true);
        setImportedLinks([]);

        try {
            const response = await fetch("/api/import/linktree", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username.trim() }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || t("links.importFailed"));
            }

            const data = await response.json();

            if (data.links && data.links.length > 0) {
                const linksWithSelection = data.links.map((link: any) => ({
                    ...link,
                    selected: true,
                }));
                setImportedLinks(linksWithSelection);
                setProfileName(data.username);
                toast.success(t("links.linksFound").replace("{count}", data.count.toString()));
            } else {
                toast.info(t("links.noLinksFound"));
            }
        } catch (error: any) {
            console.error("Linktree import error:", error);
            toast.error(error.message || t("links.importError"));
        } finally {
            setIsLoading(false);
        }
    };

    const toggleLinkSelection = (index: number) => {
        setImportedLinks(prev =>
            prev.map((link, i) =>
                i === index ? { ...link, selected: !link.selected } : link
            )
        );
    };

    const addSelectedLinks = () => {
        const selected = importedLinks.filter(l => l.selected);
        onLinksImported(selected.map(({ selected, ...link }) => ({
            title: link.title,
            url: link.url,
            icon: link.icon || "globe",
        })));
        setImportedLinks([]);
        setProfileName(null);
        setUsername("");
        toast.success(t("links.linksAdded").replace("{count}", selected.length.toString()));
    };

    const clearResults = () => {
        setImportedLinks([]);
        setProfileName(null);
    };

    const selectedCount = importedLinks.filter(l => l.selected).length;

    return (
        <div className="space-y-4">
            {/* Input */}
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={t("links.usernamePlaceholder")}
                        className="pl-11 h-12 rounded-xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                        onKeyDown={(e) => e.key === "Enter" && handleImport()}
                    />
                </div>
                <Button
                    onClick={handleImport}
                    disabled={isLoading || !username.trim()}
                    className="h-12 px-6 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold hover:opacity-90"
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            {t("links.fetch")}
                        </>
                    )}
                </Button>
            </div>

            <p className="text-xs text-zinc-500" dangerouslySetInnerHTML={{ __html: t("links.formatHint") }} />

            {/* Imported Links Preview */}
            <AnimatePresence>
                {importedLinks.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-green-100 dark:bg-green-900/30">
                                    <Link2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-zinc-900 dark:text-white">
                                        {t("links.linksFoundTitle").replace("{count}", importedLinks.length.toString())}
                                    </p>
                                    <p className="text-xs text-zinc-500">@{profileName}</p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearResults}
                                className="rounded-full text-red-500"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>

                        {/* Links List */}
                        <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                            {importedLinks.map((link, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => toggleLinkSelection(index)}
                                    className={cn(
                                        "p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3",
                                        link.selected
                                            ? "border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10"
                                            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                                    )}
                                >
                                    {/* Checkbox */}
                                    <div className={cn(
                                        "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                                        link.selected
                                            ? "border-green-500 bg-green-500"
                                            : "border-zinc-300 dark:border-zinc-700"
                                    )}>
                                        {link.selected && <Check className="w-3 h-3 text-white" />}
                                    </div>

                                    {/* Icon */}
                                    <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                                        {ICON_MAP[link.icon || "globe"] || <Globe className="w-4 h-4" />}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm text-zinc-900 dark:text-white truncate">
                                            {link.title}
                                        </p>
                                        <p className="text-xs text-zinc-500 truncate">
                                            {link.url}
                                        </p>
                                    </div>

                                    {/* External link */}
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                                    </a>
                                </motion.div>
                            ))}
                        </div>

                        {/* Add Button */}
                        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
                            <Button
                                onClick={addSelectedLinks}
                                disabled={selectedCount === 0}
                                className="w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold hover:opacity-90 disabled:opacity-50"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                {t("links.addLinks").replace("{count}", selectedCount.toString())}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}

