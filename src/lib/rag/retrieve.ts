import { createHash } from "node:crypto";
import { after } from "next/server";
import prisma from "@/lib/db";
import { chunkBlock, type Chunk, type SourceBlock } from "./chunk";
import { chunkKey, fuse, keywordRank } from "./rank";
import { embed, embedQuery, EMBED_MODEL } from "./embed";
import { indexedCounts, saveBlockVectors, vectorSearch } from "./store";

const TOP_K = 6;
/** Bilgi bu kadar küçükse arama yapmadan hepsi verilir. */
const SMALL_KB_CHARS = 4_000;
const MIN_SIMILARITY = Number(process.env.RAG_MIN_SIMILARITY) || 0.55;

const hashOf = (b: SourceBlock) =>
    createHash("sha256").update(`${EMBED_MODEL}\0${b.title}\0${b.content}`).digest("hex");

const inFlight = new Set<string>();

async function indexBlocks(userId: string, stale: { block: SourceBlock; chunks: Chunk[]; hash: string }[]) {
    for (const { block, chunks, hash } of stale) {
        if (inFlight.has(block.id)) continue;
        inFlight.add(block.id);
        try {
            const vectors = await embed(chunks.map((c) => `${c.title}\n${c.text}`), "RETRIEVAL_DOCUMENT");
            await saveBlockVectors(prisma, userId, hash, chunks, vectors);
        } catch (error) {
            console.warn(`[RAG] indexleme başarısız block=${block.id}:`, (error as Error).message);
        } finally {
            inFlight.delete(block.id);
        }
    }
}

export async function retrieve(userId: string, query: string, blocks: SourceBlock[]): Promise<Chunk[]> {
    const items = blocks.map((block) => ({ block, chunks: chunkBlock(block), hash: hashOf(block) }));
    const chunks = items.flatMap((i) => i.chunks);
    const small = chunks.reduce((n, c) => n + c.text.length, 0) <= SMALL_KB_CHARS;
    if (small) return chunks;

    let vectorKeys: string[] = [];
    try {
        const counts = await indexedCounts(prisma, userId);
        const stale = items.filter((i) => counts.get(`${i.block.id}:${i.hash}`) !== i.chunks.length);
        // Cevabı bekletmeden arka planda indexle; bu sırada kelime araması çalışır.
        if (stale.length) after(() => indexBlocks(userId, stale));

        const rows = await vectorSearch(prisma, userId, await embedQuery(query), MIN_SIMILARITY);
        const current = new Set(items.map((i) => `${i.block.id}:${i.hash}`));
        vectorKeys = rows.filter((r) => current.has(`${r.blockId}:${r.sourceHash}`)).map(chunkKey);
    } catch (error) {
        console.warn("[RAG] vektör araması yok, kelime aramasına düşüldü:", (error as Error).message);
    }

    const byKey = new Map(chunks.map((c) => [chunkKey(c), c]));
    return fuse([vectorKeys, keywordRank(query, chunks)], TOP_K).map((k) => byKey.get(k)!);
}
