"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Code,
    Palette,
    Briefcase,
    Sparkles,
    Check,
    Loader2,
    User,
    Megaphone,
    Camera,
    GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { useLanguage } from "@/components/LanguageProvider";

interface TemplateBlock {
    title: string;
    content: string;
    category: string;
    priority: number;
}

interface Template {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    blocks: TemplateBlock[];
}

interface KnowledgeTemplatesProps {
    onTemplateApply: (blocks: TemplateBlock[]) => Promise<void>;
    currentBlockCount: number;
    maxBlocks: number;
}

export function KnowledgeTemplates({ onTemplateApply, currentBlockCount, maxBlocks }: KnowledgeTemplatesProps) {
    const { t } = useLanguage();
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [isApplying, setIsApplying] = useState(false);

    const TEMPLATES: Template[] = [
        {
            id: "developer",
            name: t("knowledge.templates.developer.name"),
            description: t("knowledge.templates.developer.desc"),
            icon: <Code className="w-5 h-5" />,
            color: "from-blue-500 to-cyan-500",
            blocks: [
                {
                    title: t("knowledge.templates.developer.blocks.skills"),
                    content: t("knowledge.templates.developer.blocks.skillsContent"),
                    category: "Skills",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.developer.blocks.workStyle"),
                    content: t("knowledge.templates.developer.blocks.workStyleContent"),
                    category: "Work Style",
                    priority: 70,
                },
                {
                    title: t("knowledge.templates.developer.blocks.projects"),
                    content: t("knowledge.templates.developer.blocks.projectsContent"),
                    category: "Projects",
                    priority: 80,
                },
                {
                    title: t("knowledge.templates.developer.blocks.contact"),
                    content: t("knowledge.templates.developer.blocks.contactContent"),
                    category: "Contact",
                    priority: 60,
                },
            ],
        },
        {
            id: "designer",
            name: t("knowledge.templates.designer.name"),
            description: t("knowledge.templates.designer.desc"),
            icon: <Palette className="w-5 h-5" />,
            color: "from-purple-500 to-pink-500",
            blocks: [
                {
                    title: t("knowledge.templates.designer.blocks.skills"),
                    content: t("knowledge.templates.designer.blocks.skillsContent"),
                    category: "Skills",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.designer.blocks.philosophy"),
                    content: t("knowledge.templates.designer.blocks.philosophyContent"),
                    category: "Philosophy",
                    priority: 80,
                },
                {
                    title: t("knowledge.templates.designer.blocks.portfolio"),
                    content: t("knowledge.templates.designer.blocks.portfolioContent"),
                    category: "Portfolio",
                    priority: 85,
                },
                {
                    title: t("knowledge.templates.designer.blocks.process"),
                    content: t("knowledge.templates.designer.blocks.processContent"),
                    category: "Process",
                    priority: 70,
                },
            ],
        },
        {
            id: "freelancer",
            name: t("knowledge.templates.freelancer.name"),
            description: t("knowledge.templates.freelancer.desc"),
            icon: <Briefcase className="w-5 h-5" />,
            color: "from-amber-500 to-orange-500",
            blocks: [
                {
                    title: t("knowledge.templates.freelancer.blocks.services"),
                    content: t("knowledge.templates.freelancer.blocks.servicesContent"),
                    category: "Services",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.freelancer.blocks.availability"),
                    content: t("knowledge.templates.freelancer.blocks.availabilityContent"),
                    category: "Availability",
                    priority: 85,
                },
                {
                    title: t("knowledge.templates.freelancer.blocks.pricing"),
                    content: t("knowledge.templates.freelancer.blocks.pricingContent"),
                    category: "Pricing",
                    priority: 80,
                },
                {
                    title: t("knowledge.templates.freelancer.blocks.references"),
                    content: t("knowledge.templates.freelancer.blocks.referencesContent"),
                    category: "References",
                    priority: 70,
                },
            ],
        },
        {
            id: "content-creator",
            name: t("knowledge.templates.contentCreator.name"),
            description: t("knowledge.templates.contentCreator.desc"),
            icon: <Camera className="w-5 h-5" />,
            color: "from-red-500 to-rose-500",
            blocks: [
                {
                    title: t("knowledge.templates.contentCreator.blocks.types"),
                    content: t("knowledge.templates.contentCreator.blocks.typesContent"),
                    category: "Content",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.contentCreator.blocks.reach"),
                    content: t("knowledge.templates.contentCreator.blocks.reachContent"),
                    category: "Reach",
                    priority: 85,
                },
                {
                    title: t("knowledge.templates.contentCreator.blocks.collab"),
                    content: t("knowledge.templates.contentCreator.blocks.collabContent"),
                    category: "Collaboration",
                    priority: 80,
                },
                {
                    title: t("knowledge.templates.contentCreator.blocks.schedule"),
                    content: t("knowledge.templates.contentCreator.blocks.scheduleContent"),
                    category: "Schedule",
                    priority: 70,
                },
            ],
        },
        {
            id: "student",
            name: t("knowledge.templates.student.name"),
            description: t("knowledge.templates.student.desc"),
            icon: <GraduationCap className="w-5 h-5" />,
            color: "from-green-500 to-emerald-500",
            blocks: [
                {
                    title: t("knowledge.templates.student.blocks.education"),
                    content: t("knowledge.templates.student.blocks.educationContent"),
                    category: "Education",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.student.blocks.internship"),
                    content: t("knowledge.templates.student.blocks.internshipContent"),
                    category: "Experience",
                    priority: 85,
                },
                {
                    title: t("knowledge.templates.student.blocks.goals"),
                    content: t("knowledge.templates.student.blocks.goalsContent"),
                    category: "Goals",
                    priority: 75,
                },
                {
                    title: t("knowledge.templates.student.blocks.contact"),
                    content: t("knowledge.templates.student.blocks.contactContent"),
                    category: "Contact",
                    priority: 70,
                },
            ],
        },
        {
            id: "marketer",
            name: t("knowledge.templates.marketer.name"),
            description: t("knowledge.templates.marketer.desc"),
            icon: <Megaphone className="w-5 h-5" />,
            color: "from-indigo-500 to-violet-500",
            blocks: [
                {
                    title: t("knowledge.templates.marketer.blocks.expertise"),
                    content: t("knowledge.templates.marketer.blocks.expertiseContent"),
                    category: "Skills",
                    priority: 90,
                },
                {
                    title: t("knowledge.templates.marketer.blocks.success"),
                    content: t("knowledge.templates.marketer.blocks.successContent"),
                    category: "Results",
                    priority: 85,
                },
                {
                    title: t("knowledge.templates.marketer.blocks.tools"),
                    content: t("knowledge.templates.marketer.blocks.toolsContent"),
                    category: "Tools",
                    priority: 75,
                },
                {
                    title: t("knowledge.templates.marketer.blocks.consulting"),
                    content: t("knowledge.templates.marketer.blocks.consultingContent"),
                    category: "Services",
                    priority: 80,
                },
            ],
        },
    ];

    const handleApply = async (template: Template) => {
        const availableSlots = maxBlocks - currentBlockCount;
        if (availableSlots < template.blocks.length) {
            toast.error(t("knowledge.templates.insufficientSpace").split("{needed}").join(template.blocks.length.toString()));
            return;
        }

        setSelectedTemplate(template.id);
        setIsApplying(true);

        try {
            await onTemplateApply(template.blocks);
            toast.success(t("knowledge.templates.applied").replace("{name}", template.name));
        } catch (error: any) {
            toast.error(error.message || t("knowledge.templates.error"));
        } finally {
            setIsApplying(false);
            setSelectedTemplate(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-zinc-500">
                <Sparkles className="w-4 h-4" />
                <span>{t("knowledge.templates.startMessage")}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {TEMPLATES.map((template) => (
                    <motion.button
                        key={template.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleApply(template)}
                        disabled={isApplying}
                        className={cn(
                            "relative p-4 rounded-2xl border text-left transition-all",
                            "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700",
                            "bg-white dark:bg-zinc-900",
                            isApplying && selectedTemplate === template.id && "opacity-70"
                        )}
                    >
                        <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-white bg-gradient-to-br",
                            template.color
                        )}>
                            {isApplying && selectedTemplate === template.id ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                template.icon
                            )}
                        </div>
                        <p className="font-bold text-sm text-zinc-900 dark:text-white">
                            {template.name}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                            {template.description}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-2">
                            {t("knowledge.templates.blockCount").replace("{count}", template.blocks.length.toString())}
                        </p>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}

