"use server";

// ============== Auto-Tagging (Keyword-based) ==============

const categoryKeywords: Record<string, string[]> = {
    "Programming": ["code", "function", "api", "javascript", "typescript", "python", "react", "nodejs", "database", "sql", "git", "deploy"],
    "Design": ["design", "ui", "ux", "figma", "css", "color", "font", "layout", "responsive", "animation"],
    "Business": ["strategy", "marketing", "sales", "revenue", "customer", "growth", "analytics", "kpi", "roi"],
    "Personal": ["goal", "habit", "productivity", "learning", "skill", "career", "mindset", "motivation"],
    "Ideas": ["idea", "concept", "brainstorm", "innovation", "experiment", "prototype", "mvp"],
    "Notes": ["note", "meeting", "summary", "todo", "reminder", "task", "checklist"],
    "Resources": ["resource", "link", "article", "video", "course", "book", "documentation", "tutorial"],
};

export async function suggestCategory(content: string, title: string): Promise<string[]> {
    const text = `${title} ${content}`.toLowerCase();
    const suggestions: { category: string; score: number }[] = [];

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        let score = 0;
        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                score++;
            }
        }
        if (score > 0) {
            suggestions.push({ category, score });
        }
    }

    // Sort by score and return top 3
    return suggestions
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(s => s.category);
}

// ============== Content Summarization (Simple extraction) ==============

export async function summarizeContent(content: string, maxLength: number = 150): Promise<string> {
    if (content.length <= maxLength) return content;

    // Find the first sentence break near the limit
    const truncated = content.substring(0, maxLength);
    const lastPeriod = truncated.lastIndexOf(".");
    const lastSpace = truncated.lastIndexOf(" ");

    if (lastPeriod > maxLength * 0.5) {
        return truncated.substring(0, lastPeriod + 1);
    } else if (lastSpace > maxLength * 0.7) {
        return truncated.substring(0, lastSpace) + "...";
    }

    return truncated + "...";
}

// ============== Similar Blocks (Keyword matching) ==============

interface Block {
    id: string;
    title: string;
    content: string;
    category?: string;
    metadata?: string | null;
}

export async function findSimilarBlocks(
    targetBlock: Block,
    allBlocks: Block[],
    limit: number = 5
): Promise<{ id: string; title: string; score: number }[]> {
    const targetWords = extractKeywords(`${targetBlock.title} ${targetBlock.content}`);

    const scores = allBlocks
        .filter(block => block.id !== targetBlock.id)
        .map(block => {
            const blockWords = extractKeywords(`${block.title} ${block.content}`);
            const commonWords = targetWords.filter(word => blockWords.includes(word));
            const score = commonWords.length;

            // Boost score if same category
            const categoryBoost = block.category === targetBlock.category ? 2 : 0;

            return {
                id: block.id,
                title: block.title,
                score: score + categoryBoost
            };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    return scores;
}

function extractKeywords(text: string): string[] {
    const stopWords = new Set([
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
        "being", "have", "has", "had", "do", "does", "did", "will", "would",
        "could", "should", "may", "might", "can", "this", "that", "these",
        "those", "i", "you", "he", "she", "it", "we", "they", "what", "which",
        "who", "when", "where", "why", "how", "all", "each", "every", "both",
        "few", "more", "most", "other", "some", "such", "no", "nor", "not",
        "only", "own", "same", "so", "than", "too", "very", "just", "also"
    ]);

    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter(word => word.length > 2 && !stopWords.has(word))
        .filter((word, index, arr) => arr.indexOf(word) === index); // unique
}

// ============== Smart Search ==============

export async function smartSearch(
    query: string,
    blocks: Block[]
): Promise<{ id: string; title: string; snippet: string; relevance: number; breakdown: string[] }[]> {
    const queryWords = extractKeywords(query);

    if (queryWords.length === 0) {
        return blocks.slice(0, 10).map(b => ({
            id: b.id,
            title: b.title,
            snippet: b.content.substring(0, 100) + "...",
            relevance: 0,
            breakdown: ["Recent results (no query)"]
        }));
    }

    const results = blocks
        .map(block => {
            const blockText = `${block.title} ${block.content}`.toLowerCase();
            let relevance = 0;
            const breakdown: string[] = [];

            // 1. Check Custom Keywords (Metadata) - DOMINANCE
            let customKeywords: string[] = [];
            try {
                if (block.metadata) {
                    const meta = JSON.parse(block.metadata);
                    if (meta.customKeywords) {
                        customKeywords = meta.customKeywords.split(",").map((k: string) => k.trim().toLowerCase());
                    }
                }
            } catch (e) { }

            for (const word of queryWords) {
                // Dominance Check
                if (customKeywords.some(k => k.includes(word) || word.includes(k))) {
                    relevance += 10;
                    breakdown.push(`Custom Keyword Match (+10): ${word}`);
                }

                if (blockText.includes(word)) {
                    relevance++;

                    // Boost for title match
                    if (block.title.toLowerCase().includes(word)) {
                        relevance += 2;
                        breakdown.push(`Title Match (+3): ${word}`);
                    } else {
                        breakdown.push(`Content Match (+1): ${word}`);
                    }

                    // Boost for exact phrase
                    if (blockText.includes(query.toLowerCase())) {
                        relevance += 3;
                        breakdown.push(`Exact Phrase (+3)`);
                    }
                }
            }

            // Create snippet with highlighted context
            // We'll return HTML-safe snippet structure or just text that UI can parse
            // For now, let's find the best window
            let snippet = block.content.substring(0, 100);

            // Find best matching window
            let bestWindowStart = 0;
            let maxKeywordsInWindow = 0;

            const contentLower = block.content.toLowerCase();
            const windowSize = 120;

            // Scan for best window
            for (let i = 0; i < contentLower.length - windowSize; i += 20) {
                const windowText = contentLower.substring(i, i + windowSize);
                let count = 0;
                for (const word of queryWords) {
                    if (windowText.includes(word)) count++;
                }

                if (count > maxKeywordsInWindow) {
                    maxKeywordsInWindow = count;
                    bestWindowStart = i;
                }
            }

            // Extract the best window
            const start = Math.max(0, bestWindowStart - 10);
            const rawSnippet = block.content.substring(start, start + windowSize);
            snippet = (start > 0 ? "..." : "") + rawSnippet + (start + windowSize < block.content.length ? "..." : "");

            return {
                id: block.id,
                title: block.title,
                snippet: snippet,
                relevance,
                breakdown
            };
        })
        .filter(r => r.relevance > 0)
        .sort((a, b) => b.relevance - a.relevance);

    return results;
}

// ============== Generate Tags from Content ==============

export async function generateTags(content: string, maxTags: number = 5): Promise<string[]> {
    const words = extractKeywords(content);

    // Count word frequency
    const wordCount: Record<string, number> = {};
    for (const word of words) {
        wordCount[word] = (wordCount[word] || 0) + 1;
    }

    // Sort by frequency and return top words
    return Object.entries(wordCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, maxTags)
        .map(([word]) => word);
}

