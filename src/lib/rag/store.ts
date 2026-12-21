import type { Chunk } from "./chunk";

/** Prisma'nın ihtiyaç duyulan küçük alt kümesi (testte PGlite ile değiştirilebilir). */
export interface Db {
    $queryRawUnsafe<T = unknown>(sql: string, ...values: unknown[]): Promise<T>;
    $executeRawUnsafe(sql: string, ...values: unknown[]): Promise<number>;
}

const literal = (v: number[]) => `[${v.join(",")}]`;

/** Bloğun güncel hash ile kaç parçasının kayıtlı olduğunu döndürür. */
export async function indexedCounts(db: Db, userId: string): Promise<Map<string, number>> {
    const rows = await db.$queryRawUnsafe<{ blockId: string; sourceHash: string; n: number }[]>(
        `SELECT "blockId", "sourceHash", count(*)::int AS n FROM "KnowledgeChunk" WHERE "userId" = $1 GROUP BY 1, 2`,
        userId,
    );
    return new Map(rows.map((r) => [`${r.blockId}:${r.sourceHash}`, Number(r.n)]));
}

export async function saveBlockVectors(db: Db, userId: string, hash: string, chunks: Chunk[], vectors: number[][]) {
    for (let i = 0; i < chunks.length; i++) {
        await db.$executeRawUnsafe(
            `INSERT INTO "KnowledgeChunk" ("blockId", "idx", "userId", "sourceHash", "embedding")
             VALUES ($1, $2, $3, $4, $5::vector)
             ON CONFLICT ("blockId", "idx") DO UPDATE SET "sourceHash" = EXCLUDED."sourceHash", "embedding" = EXCLUDED."embedding"`,
            chunks[i].blockId, chunks[i].idx, userId, hash, literal(vectors[i]),
        );
    }
    if (chunks.length) {
        await db.$executeRawUnsafe(
            `DELETE FROM "KnowledgeChunk" WHERE "blockId" = $1 AND "idx" >= $2`,
            chunks[0].blockId, chunks.length,
        );
    }
}

export async function vectorSearch(db: Db, userId: string, query: number[], minSimilarity: number, limit = 20) {
    return db.$queryRawUnsafe<{ blockId: string; idx: number; sourceHash: string }[]>(
        `SELECT "blockId", "idx", "sourceHash" FROM "KnowledgeChunk"
         WHERE "userId" = $2 AND 1 - ("embedding" <=> $1::vector) >= $3
         ORDER BY "embedding" <=> $1::vector LIMIT $4`,
        literal(query), userId, minSimilarity, limit,
    );
}
