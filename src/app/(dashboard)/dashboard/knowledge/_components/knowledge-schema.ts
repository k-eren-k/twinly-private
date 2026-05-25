import { z } from "zod";

export const createKnowledgeSchema = (t: any) => z.object({
    title: z.string().min(1, t("knowledge.validationTitle") || "Title required").max(100),
    content: z.string().min(1, t("knowledge.validationContent") || "Content required").max(5000),
    category: z.string().default(""),
    priority: z.number().min(0).max(100).default(50),
    isActive: z.boolean().default(true),
    blockType: z.enum(["text", "code", "bookmark", "image", "chart"]).default("text"),
    metadata: z.string().default(""),
});

export type KnowledgeBlockValues = z.infer<ReturnType<typeof createKnowledgeSchema>>;

export interface KnowledgeBlock {
    id: string;
    title: string;
    content: string;
    category: string | null;
    priority: number;
    isActive: boolean;
    blockType: string;
    metadata: string | null;
    createdAt: Date;
}

