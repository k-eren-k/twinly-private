import { createHash } from "node:crypto";
import { after } from "next/server";
import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { chunkBlock, type Chunk, type SourceBlock } from "./chunk";
import { chunkKey, fuse, keywordRank, matchesKeyword } from "./rank";
import { embed, embedQuery, EMBED_MODEL } from "./embed";
import { indexedCounts, saveBlockVectors, vectorSearch } from "./store";

const TOP_K = 6;
/** Bilgi bu kadar küçükse arama yapmadan hepsi verilir. */
const SMALL_KB_CHARS = 4_000;
const MIN_SIMILARITY = Number(process.env.RAG_MIN_SIMILARITY) || 0.55;

const hashOf = (b: SourceBlock) =>
    createHash("sha256").update(`${EMBED_MODEL}\0${b.title}\0${b.content}`).digest("hex");

type StoredBlock = { id: string; title: string; content: string; category: string | null; priority: number; metadata: string | null };

function parseKeywords(metadata: string | null): string[] {
    try {
        const value = JSON.parse(metadata || "{}")?.customKeywords;
        return typeof value === "string" ? value.split(",").map((k) => k.trim()).filter(Boolean) : [];
    } catch {
        return [];
    }
}

/** Veritabanındaki şifreli blokları aramaya hazırlar. */
export const toSourceBlocks = (blocks: StoredBlock[]): SourceBlock[] =>
    blocks.map((b) => ({
        id: b.id,
        title: b.title,
        content: decrypt(b.content),
        category: b.category,
        priority: b.priority,
        keywords: parseKeywords(b.metadata),
    }));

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
    // Anahtar kelimesi soruda geçen bloklardan en ilgili ikişer parça her zaman en üstte yer alır.
    const boosted = items
        .filter((i) => matchesKeyword(query, i.block.keywords))
        .sort((a, b) => b.block.priority - a.block.priority)
        .flatMap((i) => [...new Set([...keywordRank(query, i.chunks), ...i.chunks.map(chunkKey)])].slice(0, 2));
    // Öncelik yalnızca birbirine yakın sonuçların sırasını değiştirir (en fazla %10).
    const priority = new Map(blocks.map((b) => [b.id, b.priority]));
    const ranked = fuse([vectorKeys, keywordRank(query, chunks)], TOP_K, (key) =>
        1 + (priority.get(byKey.get(key)!.blockId) ?? 0) / 1000);
    return [...new Set([...boosted, ...ranked])].slice(0, TOP_K).map((k) => byKey.get(k)!);
}
