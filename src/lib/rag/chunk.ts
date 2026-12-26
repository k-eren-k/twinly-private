export interface SourceBlock {
    id: string;
    title: string;
    content: string; // çözülmüş metin
    category: string | null;
    priority: number;
    keywords: string[]; // kullanıcının "öne çıkar" kelimeleri
}

export interface Chunk {
    blockId: string;
    idx: number;
    title: string;
    text: string;
}

const MAX = 800;
const OVERLAP = 100;

/** Uzun parçayı cümle/kelime sınırından, örtüşmeli böler. */
function splitLong(text: string): string[] {
    const out: string[] = [];
    let start = 0;
    while (start < text.length) {
        let end = Math.min(start + MAX, text.length);
        if (end < text.length) {
            const window = text.slice(start, end);
            const cut = Math.max(window.lastIndexOf(". "), window.lastIndexOf("\n"), window.lastIndexOf("? "), window.lastIndexOf("! "));
            const space = window.lastIndexOf(" ");
            if (cut > MAX / 2) end = start + cut + 1;
            else if (space > MAX / 2) end = start + space;
        }
        out.push(text.slice(start, end).trim());
        if (end >= text.length) break;
        start = end - OVERLAP;
    }
    return out.filter(Boolean);
}

/** Paragrafları MAX sınırına kadar birleştirir; hiçbir metni atmaz. */
export function chunkBlock(block: SourceBlock): Chunk[] {
    const paragraphs = block.content.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const pieces: string[] = [];
    let current = "";
    for (const p of paragraphs) {
        if (current && current.length + p.length + 2 > MAX) {
            pieces.push(current);
            current = "";
        }
        if (p.length > MAX) pieces.push(...splitLong(p));
        else current = current ? `${current}\n\n${p}` : p;
    }
    if (current) pieces.push(current);
    if (!pieces.length) pieces.push(block.title);
    return pieces.map((text, idx) => ({ blockId: block.id, idx, title: block.title, text }));
}
