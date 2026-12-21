import { AI_CONFIG } from "@/lib/ai-config";

export const EMBED_MODEL = process.env.GOOGLE_EMBED_MODEL || "gemini-embedding-001";
export const EMBED_DIM = 768;
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

type TaskType = "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT";

function normalize(v: number[]): number[] {
    const length = Math.hypot(...v) || 1;
    return v.map((x) => x / length);
}

export async function embed(texts: string[], taskType: TaskType, timeoutMs = 15_000): Promise<number[][]> {
    const keys = AI_CONFIG.GEMINI.API_KEYS;
    if (!keys.length) throw new Error("No Gemini API key");
    const out: number[][] = [];
    for (let i = 0; i < texts.length; i += 100) {
        const body = JSON.stringify({
            requests: texts.slice(i, i + 100).map((text) => ({
                model: `models/${EMBED_MODEL}`,
                content: { parts: [{ text }] },
                taskType,
                outputDimensionality: EMBED_DIM,
            })),
        });
        let error: unknown;
        let done = false;
        for (const key of keys) {
            try {
                const res = await fetch(`${BASE}/${EMBED_MODEL}:batchEmbedContents`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
                    body,
                    signal: AbortSignal.timeout(timeoutMs),
                });
                if (!res.ok) throw new Error(`Embedding HTTP ${res.status}`);
                const data = await res.json();
                out.push(...data.embeddings.map((e: { values: number[] }) => normalize(e.values)));
                done = true;
                break;
            } catch (e) {
                error = e;
            }
        }
        if (!done) throw error;
    }
    return out;
}

const queryCache = new Map<string, number[]>();

export async function embedQuery(text: string): Promise<number[]> {
    const cached = queryCache.get(text);
    if (cached) return cached;
    const [vector] = await embed([text], "RETRIEVAL_QUERY", 4_000);
    if (queryCache.size >= 500) queryCache.delete(queryCache.keys().next().value!);
    queryCache.set(text, vector);
    return vector;
}
