"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FileText,
    Upload,
    Loader2,
    Check,
    X,
    User,
    Briefcase,
    GraduationCap,
    Globe,
    Mail,
    Phone,
    MapPin,
    Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ParsedProfile {
    name: string | null;
    headline: string | null;
    bio: string | null;
    contactEmail: string | null;
    phone: string | null;
    location: string | null;
    website: string | null;
    skills: string[];
    languages: string[];
    education: Array<{
        school: string;
        degree: string;
        field?: string;
        startYear?: string;
        endYear?: string;
    }>;
    workHistory: Array<{
        company: string;
        role: string;
        startYear?: string;
        endYear?: string;
        description?: string;
    }>;
    links: Array<{
        title: string;
        url: string;
        icon?: string;
    }>;
    knowledgeBlocks?: Array<{
        title: string;
        content: string;
        category: string;
        priority: number;
    }>;
}

interface CVParserProps {
    onProfileParsed: (profile: ParsedProfile) => Promise<void>;
}

export function CVParser({ onProfileParsed }: CVParserProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [parsedProfile, setParsedProfile] = useState<ParsedProfile | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isApplying, setIsApplying] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const parseCV = async (file: File) => {
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Dosya boyutu 5MB'dan küçük olmalı");
            return;
        }

        const ext = file.name.split(".").pop()?.toLowerCase();
        if (!["txt", "md", "doc", "docx", "pdf"].includes(ext || "")) {
            toast.error("Desteklenen formatlar: PDF, TXT, MD, DOC, DOCX");
            return;
        }

        setIsAnalyzing(true);
        setFileName(file.name);
        setParsedProfile(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/user/profile/parse-cv", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "CV analizi başarısız");
            }

            const data = await response.json();
            setParsedProfile({
                ...data.profileData,
                knowledgeBlocks: data.knowledgeBlocks
            });
            toast.success("CV başarıyla analiz edildi!");
        } catch (error: any) {
            console.error("CV parse error:", error);
            toast.error(error.message || "CV analizi sırasında hata oluştu");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) await parseCV(files[0]);
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) await parseCV(files[0]);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const applyToProfile = async () => {
        if (!parsedProfile) return;
        setIsApplying(true);
        try {
            await onProfileParsed(parsedProfile);
            toast.success("Profil güncellendi!");
            setParsedProfile(null);
            setFileName(null);
        } catch (error: any) {
            toast.error(error.message || "Profil güncellenemedi");
        } finally {
            setIsApplying(false);
        }
    };

    const clearResults = () => {
        setParsedProfile(null);
        setFileName(null);
    };

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".txt,.md,.doc,.docx,.pdf"
                className="hidden"
            />

            {/* Upload Zone */}
            {!parsedProfile && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
                    onDrop={handleDrop}
                    onClick={() => !isAnalyzing && fileInputRef.current?.click()}
                    className={cn(
                        "relative overflow-hidden rounded-2xl border-2 border-dashed p-6 cursor-pointer transition-all",
                        isDragOver
                            ? "border-purple-500 bg-purple-50/50 dark:bg-purple-900/10"
                            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700",
                        isAnalyzing && "pointer-events-none opacity-70"
                    )}
                >
                    <div className="flex flex-col items-center text-center">
                        {isAnalyzing ? (
                            <>
                                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-3">
                                    <Loader2 className="w-6 h-6 text-purple-600 animate-spin" />
                                </div>
                                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                    CV Analiz Ediliyor...
                                </p>
                                <p className="text-xs text-zinc-500">{fileName}</p>
                            </>
                        ) : (
                            <>
                                <div className={cn(
                                    "w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors",
                                    isDragOver
                                        ? "bg-purple-500 text-white"
                                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                                )}>
                                    <FileText className="w-6 h-6" />
                                </div>
                                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                    CV Yükle & Profili Doldur
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">
                                    CV'nizi sürükleyin veya tıklayın. AI profilinizi otomatik dolduracak.
                                </p>
                            </>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Parsed Profile Preview */}
            <AnimatePresence>
                {parsedProfile && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/30">
                                    <Sparkles className="w-4 h-4 text-purple-600" />
                                </div>
                                <div>
                                    <p className="font-bold text-zinc-900 dark:text-white">
                                        CV Analiz Edildi
                                    </p>
                                    <p className="text-xs text-zinc-500">{fileName}</p>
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

                        {/* Content */}
                        <div className="p-4 space-y-4 max-h-80 overflow-y-auto">
                            {/* Basic Info */}
                            {parsedProfile.name && (
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-zinc-400" />
                                    <span className="font-semibold">{parsedProfile.name}</span>
                                </div>
                            )}
                            {parsedProfile.headline && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">{parsedProfile.headline}</p>
                            )}

                            {/* Contact */}
                            <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
                                {parsedProfile.contactEmail && (
                                    <span className="flex items-center gap-1">
                                        <Mail className="w-3 h-3" /> {parsedProfile.contactEmail}
                                    </span>
                                )}
                                {parsedProfile.phone && (
                                    <span className="flex items-center gap-1">
                                        <Phone className="w-3 h-3" /> {parsedProfile.phone}
                                    </span>
                                )}
                                {parsedProfile.location && (
                                    <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" /> {parsedProfile.location}
                                    </span>
                                )}
                            </div>

                            {/* Skills */}
                            {parsedProfile.skills.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {parsedProfile.skills.slice(0, 10).map((skill, i) => (
                                        <span key={i} className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Work */}
                            {parsedProfile.workHistory.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-zinc-500 flex items-center gap-1">
                                        <Briefcase className="w-3 h-3" /> Deneyim
                                    </p>
                                    {parsedProfile.workHistory.slice(0, 3).map((job, i) => (
                                        <div key={i} className="text-xs">
                                            <p className="font-medium">{job.role} @ {job.company}</p>
                                            <p className="text-zinc-500">{job.startYear} - {job.endYear}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Education */}
                            {parsedProfile.education.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-zinc-500 flex items-center gap-1">
                                        <GraduationCap className="w-3 h-3" /> Eğitim
                                    </p>
                                    {parsedProfile.education.slice(0, 2).map((edu, i) => (
                                        <div key={i} className="text-xs">
                                            <p className="font-medium">{edu.school}</p>
                                            <p className="text-zinc-500">{edu.degree}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Apply Button */}
                        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
                            <Button
                                onClick={applyToProfile}
                                disabled={isApplying}
                                className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-[#0B0B0C] font-bold"
                            >
                                {isApplying ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                ) : (
                                    <Check className="w-4 h-4 mr-2" />
                                )}
                                Profili Güncelle
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

