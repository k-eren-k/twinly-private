import { foldText } from "@/lib/text-fold";
import type { Chunk } from "./chunk";

const STOP = new Set(("a an the and or is are was in on at to for of with do does you your i me my what how " +
    "ve veya ile için bir bu şu o ama de da ki mi mu mü mı nasıl neden ne ben sen var yok gibi").split(" ").map(foldText));

const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Unicode uyumlu; büyük/küçük harf ve aksan farkı gözetmez. */
export function tokenize(text: string): string[] {
    return foldText(text)
        .split(/[^\p{L}\p{M}\p{N}+#]+/u)
        .filter((t) => t.length > 1 && !STOP.has(t))
        .flatMap((t) => {
            // Boşluksuz yazılan dillerde kelime sınırı yok: ikili karakter parçaları kullanılır.
            if (UNSPACED.test(t)) return Array.from({ length: t.length - 1 }, (_, i) => t.slice(i, i + 2));
            // Türkçe ekler için kaba kök: "fiyatın" ve "fiyatlar" -> "fiyat"
            return [t.length > 5 ? t.slice(0, 5) : t];
        });
}

/** Anahtar kelimelerden herhangi birinin tamamı soruda geçiyor mu? */
export function matchesKeyword(query: string, keywords: string[]): boolean {
    const terms = new Set(tokenize(query));
    return keywords.some((k) => {
        const parts = tokenize(k);
        return parts.length > 0 && parts.every((p) => terms.has(p));
    });
}

export const chunkKey = (c: { blockId: string; idx: number }) => `${c.blockId}:${c.idx}`;

/** BM25: eşleşmesi olan parçaların anahtarlarını en iyiden kötüye döndürür. */
export function keywordRank(query: string, chunks: Chunk[], limit = 20): string[] {
    const terms = [...new Set(tokenize(query))];
    const docs = chunks.map((c) => tokenize(`${c.title} ${c.title} ${c.text}`));
    const avg = docs.reduce((n, d) => n + d.length, 0) / (docs.length || 1);
    const df = new Map(terms.map((t) => [t, docs.filter((d) => d.includes(t)).length]));
    return chunks
        .map((c, i) => {
            let score = 0;
            for (const t of terms) {
                const tf = docs[i].filter((x) => x === t).length;
                if (!tf) continue;
                const n = df.get(t)!;
                const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
                score += (idf * tf * 2.5) / (tf + 1.5 * (0.25 + (0.75 * docs[i].length) / (avg || 1)));
            }
            return { key: chunkKey(c), score };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((r) => r.key);
}

/** Reciprocal Rank Fusion. `weight` ile bazı parçalar hafifçe öne alınabilir. */
export function fuse(rankings: string[][], limit: number, weight: (key: string) => number = () => 1): string[] {
    const scores = new Map<string, number>();
    for (const ranking of rankings) {
        ranking.forEach((key, i) => scores.set(key, (scores.get(key) || 0) + weight(key) / (60 + i + 1)));
    }
    return [...scores].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([k]) => k);
}

/** "peki fiyatı?" gibi kısa soruları önceki soruyla birlikte arar (ek model çağrısı yok). */
export function retrievalQuery(message: string, history: { role: string; content: string }[]): string {
    if (message.trim().split(/\s+/).length > 4) return message;
    const previous = [...history].reverse().find((m) => m.role === "user");
    return previous ? `${previous.content.slice(0, 300)}\n${message}` : message;
}
