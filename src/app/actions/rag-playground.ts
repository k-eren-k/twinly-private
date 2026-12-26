"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { retrieve, toSourceBlocks } from "@/lib/rag/retrieve";
import { chunkBlock } from "@/lib/rag/chunk";

export interface RetrievalPreview {
    chunks: { key: string; title: string; text: string }[];
    totalChunks: number;
}

/** Ziyaretçi sohbetiyle aynı aramayı çalıştırır ve modele gidecek parçaları döndürür. */
export async function previewRetrieval(query: string): Promise<RetrievalPreview | null> {
    const session = await auth();
    if (!session?.user?.id) return null;

    const blocks = toSourceBlocks(
        await prisma.knowledgeBlock.findMany({ where: { userId: session.user.id, isActive: true } })
    );
    const chunks = await retrieve(session.user.id, query.trim().slice(0, 1000), blocks);
    return {
        chunks: chunks.map((c) => ({ key: `${c.blockId}:${c.idx}`, title: c.title, text: c.text })),
        totalChunks: blocks.reduce((n, b) => n + chunkBlock(b).length, 0),
    };
}
