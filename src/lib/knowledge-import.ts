export interface ImportedBlock {
    title: string;
    content: string;
    category: string;
    priority: number;
}

/** AI çıktısındaki eksik veya yanlış tipte alanları düzeltir, boş blokları atar. */
export function cleanBlocks(raw: unknown, defaultCategory: string): ImportedBlock[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((b) => b && b.title && b.content)
        .map((b) => ({
            title: String(b.title).slice(0, 100),
            content: String(b.content).slice(0, 5000),
            category: String(b.category || defaultCategory).slice(0, 50),
            priority: clampPriority(b.priority),
        }));
}

export function clampPriority(value: unknown): number {
    const n = Number(value ?? 50);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 50;
}

/** İçe aktarmada birden çok uzun blok üretilir; sohbetin kısa sınırları yetmez. */
export const IMPORT_AI_OPTIONS = { maxOutputTokens: 8192, timeoutMs: 45_000 };
