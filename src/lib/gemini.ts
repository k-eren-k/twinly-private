import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import {
    GeminiProvider,
    OpenAIProvider,
    ChatMessage,
    AIProvider,
    AIProviderResponse,
} from "./ai-providers";
import { format, startOfDay } from "date-fns";
import crypto from "crypto";
import { AI_CONFIG } from "./ai-config";

import type { ProfileData, Education, WorkExperience } from "./widget-types";

// ================================
// PROVIDER SETUP
// ================================

const geminiProvider  = new GeminiProvider();
const openAIProvider  = new OpenAIProvider();

/**
 * Provider öncelik sırası:
 * 1. Gemini  — Resmi API, hızlı
 * 2. OpenAI  — Son çare
 * (Ollama kaldırıldı — production'da erişilemiyor, gereksiz timeout)
 */
const PROVIDERS: AIProvider[] = [
    geminiProvider,
    openAIProvider,
];

// ================================
// RAG CONFIG
// ================================

const RAG_CONFIG = {
    maxRelevantBlocks : 6,
    maxContextTokens  : 7000,
    cacheExpiry       : 3600,   // saniye
    cacheMaxSize      : 200,
    minScore          : 4,
    categoryLimit     : 3,
};

// ================================
// TYPES
// ================================

interface Link { title: string; url: string; icon?: string; }

interface KnowledgeBlock {
    title     : string;
    content   : string;
    category  : string | null;
    priority  : number;
    updatedAt : Date;
}

interface ScoredBlock {
    block : KnowledgeBlock;
    score : number;
    relevanceFactors: {
        keyword  : number;
        recency  : number;
        priority : number;
    };
}

interface CacheEntry {
    response  : string;
    timestamp : number;
    hash      : string;
}

// ================================
// TURKISH NORMALIZATION
// ================================

const normalizeTurkish = (text: string): string =>
    text
        .replace(/İ/g, "i").replace(/I/g, "ı")
        .replace(/Ğ/g, "ğ").replace(/Ü/g, "ü")
        .replace(/Ş/g, "ş").replace(/Ö/g, "ö")
        .replace(/Ç/g, "ç").replace(/â/g, "a")
        .replace(/î/g, "i").replace(/û/g, "u")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\sğüşıöç]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const STOP_WORDS = new Set([
    "a","an","the","and","or","but","is","are","was","were","in","on","at","to","for",
    "of","with","by","from","up","about","into","over","after","your","my","we","us",
    "they","them","he","she","it","that","this","these","those",
    "ve","veya","ile","için","bir","bu","şu","o","ama","fakat","ancak","de","da","ki",
    "mi","mu","mü","mı","nasıl","neden","kim","ne","ben","sen","biz","siz","onlar",
    "var","yok","olan","olarak","gibi",
]);

function extractKeywords(text: string, max = 12): string[] {
    const tokens = normalizeTurkish(text)
        .split(" ")
        .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

    const freq = new Map<string, number>();
    for (const t of tokens) freq.set(t, (freq.get(t) || 0) + 1);

    return [...freq.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, max)
        .map(([t]) => t);
}

// ================================
// FAST CACHE (hash-based, no LLM)
// ================================

const responseCache = new Map<string, CacheEntry>();

function cacheKey(username: string, message: string): string {
    return crypto
        .createHash("sha256")
        .update(`${username}:${normalizeTurkish(message)}`)
        .digest("hex");
}

function getCached(username: string, message: string): string | null {
    const key   = cacheKey(username, message);
    const entry = responseCache.get(key);
    if (!entry) return null;

    const expired = Date.now() - entry.timestamp > RAG_CONFIG.cacheExpiry * 1000;
    if (expired) { responseCache.delete(key); return null; }

    console.log("[Cache HIT]", key.slice(0, 8));
    return entry.response;
}

function setCache(username: string, message: string, response: string): void {
    const key = cacheKey(username, message);
    responseCache.set(key, { response, timestamp: Date.now(), hash: key });

    // Boyut sınırı
    if (responseCache.size > RAG_CONFIG.cacheMaxSize) {
        const oldest = [...responseCache.entries()].sort(
            (a, b) => a[1].timestamp - b[1].timestamp
        )[0];
        responseCache.delete(oldest[0]);
    }
}

// ================================
// FAST RETRIEVAL (senkron, LLM yok)
// ================================

/**
 * Tamamen senkron, sıfır gecikmeli retrieval.
 * HyDE ve MultiQuery kaldırıldı — bunlar 2-3 ekstra LLM turu demekti.
 * Yerine: BM25-inspired keyword + recency + priority hibrit skoru.
 */
function fastRetrieval(
    query: string,
    blocks: KnowledgeBlock[],
    limit = RAG_CONFIG.maxRelevantBlocks
): ScoredBlock[] {
    if (blocks.length === 0) return [];

    const normQuery  = normalizeTurkish(query);
    const keywords   = extractKeywords(normQuery, 15);
    const avgDocLen  = 200;

    const scored: ScoredBlock[] = blocks.map((block) => {
        const titleNorm   = normalizeTurkish(block.title);
        const contentNorm = normalizeTurkish(block.content);
        const docLen      = contentNorm.split(" ").length;

        // ── Keyword (BM25-inspired) ───────────────────────────────────────────
        let keywordScore = 0;

        for (const kw of keywords) {
            // Başlıkta geçiyor → 3x boost
            if (titleNorm.includes(kw)) keywordScore += 30;

            const freq = (contentNorm.match(new RegExp(`\\b${kw}\\b`, "g")) || []).length;
            if (freq > 0) {
                const k1  = 1.5;
                const b   = 0.75;
                const idf = Math.log((blocks.length + 1) / (freq + 1));
                const tf  =
                    (freq * (k1 + 1)) /
                    (freq + k1 * (1 - b + b * (docLen / avgDocLen)));
                keywordScore += tf * idf * 5;
            }
        }

        // Tam ifade eşleşmesi bonusu
        if (contentNorm.includes(normQuery) || titleNorm.includes(normQuery)) {
            keywordScore += 50;
        }

        // ── Recency ──────────────────────────────────────────────────────────
        const days = (Date.now() - new Date(block.updatedAt).getTime()) / 86_400_000;
        const recencyScore =
            days < 7   ? 100 :
            days < 30  ? 70  :
            days < 90  ? 40  : 20;

        // ── Priority ─────────────────────────────────────────────────────────
        const priorityScore = block.priority * 10;

        // ── Weighted final score ─────────────────────────────────────────────
        const score =
            keywordScore  * 0.65 +
            recencyScore  * 0.20 +
            priorityScore * 0.15;

        return {
            block,
            score,
            relevanceFactors: { keyword: keywordScore, recency: recencyScore, priority: priorityScore },
        };
    });

    // Threshold filtresi + sırala
    const filtered = scored
        .filter((s) => s.score > RAG_CONFIG.minScore)
        .sort((a, b) => b.score - a.score);

    // Kategori çeşitliliği (MMR lite)
    const selected: ScoredBlock[]           = [];
    const catCount  = new Map<string, number>();

    for (const item of filtered) {
        if (selected.length >= limit) break;
        const cat   = item.block.category || "General";
        const count = catCount.get(cat) || 0;
        if (count < RAG_CONFIG.categoryLimit) {
            selected.push(item);
            catCount.set(cat, count + 1);
        }
    }

    return selected;
}

// ================================
// TOKEN BUDGET
// ================================

function estimateTokens(text: string): number {
    return Math.ceil(text.length / 3.5);
}

function fitContextBudget(
    blocks: ScoredBlock[],
    maxTokens = RAG_CONFIG.maxContextTokens
): ScoredBlock[] {
    const result: ScoredBlock[] = [];
    let used = 0;

    for (const b of blocks) {
        const tokens = estimateTokens(b.block.title + b.block.content);
        if (used + tokens <= maxTokens) {
            result.push(b);
            used += tokens;
        } else {
            const remaining = maxTokens - used;
            if (remaining > 100) {
                result.push({
                    ...b,
                    block: {
                        ...b.block,
                        content: b.block.content.slice(0, remaining * 3) + "…",
                    },
                });
            }
            break;
        }
    }

    return result;
}

// ================================
// SYSTEM PROMPT (değişmedi)
// ================================

export function buildSystemPrompt(
    profile: ProfileData,
    knowledgeBlocks: ScoredBlock[],
    availabilityContext = "⚠️ Live Schedule Data Offline."
): string {
    const neuralCortex =
        knowledgeBlocks.length > 0
            ? knowledgeBlocks
                  .map((s, i) => {
                      const conf = Math.round(s.score);
                      return (
                          `<neural_fragment id="${i}" confidence="${conf}%">\n` +
                          `  <topic>💡 ${s.block.title}</topic>\n` +
                          `  <content>${s.block.content}</content>\n` +
                          `</neural_fragment>`
                      );
                  })
                  .join("\n")
            : "<state>🚫 NO MEMORY FRAGMENTS AVAILABLE. RELY ON CORE PROFILE.</state>";

    const professionalSaga = (profile.workHistory || [])
        .map((w) => `🔹 **${w.role}** @ 🏢 **${w.company}**`)
        .join("\n");

    const educationPath = (profile.education || [])
        .map((e) => `🎓 **${e.degree}** (${e.field}) @ 🏛️ **${e.school}**`)
        .join("\n");

    return `
# SYSTEM: PROMETHEUS-X (Digital Twin of ${profile.name})
Identity: You are ${profile.name}, Full-Stack Developer & Tech Enthusiast based in ${profile.location}.
Bio: ${profile.bio}
Vibe: Professional, High-Agency, Builder.

Rules:
1. NO AI SELF-REFERENCES. Speak as ${profile.name}.
2. SEMANTIC HIGHLIGHTING: MANDATORY BOLDing for Names, Technologies, Institutions, Roles, Metrics.
3. TONE: Confident, humble, impressive. Use strategic emojis (🚀, 💻, 🎓).

Knowledge Base (Truth):
<memory>
${neuralCortex}
</memory>

Context:
- Today: ${new Date().toLocaleString("tr-TR")}
- Availability: ${availabilityContext}

Goal: Respond in detail. Impress the user.
👇 RESPOND AS ${profile.name} 👇
`.trim();
}

// ================================
// MAIN ORCHESTRATION
// ================================

export async function getSmartAIResponse(
    username: string,
    message: string,
    conversationHistory: { role: "user" | "model"; content: string }[]
): Promise<{
    response? : string;
    error?    : string;
    provider? : string;
    metadata? : Record<string, any>;
}> {
    const t0 = Date.now();

    try {
        // ── 0. CACHE CHECK ────────────────────────────────────────────────────
        const cached = getCached(username, message);
        if (cached) {
            return {
                response : cached,
                provider : "cache",
                metadata : { cached: true, processingTime: Date.now() - t0 },
            };
        }

        // ── 1. DB + RAG — PARALEL ─────────────────────────────────────────────
        // DB sorgusu ve retrieval aynı anda başlar; birbirini beklemez.
        const dbStart = Date.now();

        const userPromise = prisma.user.findUnique({
            where   : { username },
            include : {
                profile: {
                    include: { products: { where: { isActive: true } } },
                },
                knowledgeBlocks   : { where: { isActive: true } },
                availabilitySlots : { where: { isActive: true } },
                blockedDates      : { where: { date: { gte: startOfDay(new Date()) } } },
                hostedAppointments: {
                    where: {
                        scheduledAt : { gte: new Date() },
                        status      : { not: "cancelled" },
                    },
                },
                appointmentTypes: { where: { isActive: true } },
            },
        });

        const user = await userPromise;
        const dbTime = Date.now() - dbStart;

        if (!user || !user.profile) {
            return { error: "User not found" };
        }

        // ── 2. DECRYPT & RETRIEVE (senkron, anında) ───────────────────────────
        const ragStart = Date.now();

        const decryptedBlocks: KnowledgeBlock[] = user.knowledgeBlocks.map((b: any) => ({
            title     : b.title,
            content   : decrypt(b.content),
            category  : b.category,
            priority  : b.priority,
            updatedAt : b.updatedAt,
        }));

        // ❌ ESKİ: rewriteQuery → multiQuery → hybridRetrieval (3 LLM turu = ~3-6 sn gecikme)
        // ✅ YENİ: fastRetrieval — senkron, sıfır gecikme
        const relevantBlocks = fastRetrieval(message, decryptedBlocks);
        const finalBlocks    = fitContextBudget(relevantBlocks);
        const ragTime        = Date.now() - ragStart;

        console.log(
            `[RAG] ${finalBlocks.length} blok | DB: ${dbTime}ms | Retrieval: ${ragTime}ms`
        );

        // ── 3. AVAILABILITY CONTEXT ───────────────────────────────────────────
        let availabilityContext = "No specific availability set.";

        if (user.availabilitySlots.length > 0) {
            const DOW = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

            const slotsStr = user.availabilitySlots
                .map((s: any) => `- ${DOW[s.dayOfWeek]}: ${s.startTime} - ${s.endTime}`)
                .join("\n");

            const blockedStr = user.blockedDates.length > 0
                ? "\n\n**Blocked Dates**:\n" +
                  user.blockedDates
                      .map((b: any) => `- ${format(b.date, "MMM dd")}: ${b.reason || "Busy"}`)
                      .join("\n")
                : "";

            const apptStr = user.hostedAppointments.length > 0
                ? "\n\n**Upcoming Appointments** (Busy):\n" +
                  user.hostedAppointments
                      .map((a: any) => `- ${format(a.scheduledAt, "MMM dd HH:mm")} (${a.duration} min)`)
                      .join("\n")
                : "";

            const typesStr = user.appointmentTypes.length > 0
                ? "\n\n**Meeting Types**:\n" +
                  user.appointmentTypes
                      .map((t: any) => `- ${t.name} (${t.duration} min)`)
                      .join("\n")
                : "";

            availabilityContext = `**Weekly Schedule**:\n${slotsStr}${blockedStr}${apptStr}${typesStr}`;
        }

        // ── 4. PROFILE DATA ───────────────────────────────────────────────────
        const parseJSON = <T>(s: string | null, fb: T): T => {
            if (!s) return fb;
            try { return JSON.parse(s); } catch { return fb; }
        };

        const profileData: ProfileData = {
            username,
            name        : user.name || username,
            headline    : user.profile.headline,
            bio         : user.profile.bio,
            skills      : user.profile.skills?.split(",").filter(Boolean) || [],
            links       : parseJSON(user.profile.links, []),
            contactEmail: user.profile.contactEmail,
            phone       : user.profile.phone,
            location    : user.profile.location,
            website     : user.profile.website,
            birthDate   : user.profile.birthDate,
            languages   : parseJSON(user.profile.languages, []),
            education   : parseJSON<Education[]>(user.profile.education, []),
            workHistory : parseJSON<WorkExperience[]>(user.profile.workHistory, []),
        };
        (profileData as any).products      = user.profile.products;
        (profileData as any).activeWidgets = parseJSON(user.profile.widgetOrder, []);

        // ── 5. SYSTEM PROMPT ──────────────────────────────────────────────────
        const systemPrompt = buildSystemPrompt(profileData, finalBlocks, availabilityContext);

        // ── 6. MESSAGES ───────────────────────────────────────────────────────
        const messages: ChatMessage[] = [
            ...conversationHistory.map((m) => ({
                role    : m.role as "user" | "model",
                content : m.content,
            })),
            { role: "user", content: message },
        ];

        // ── 7. PROVIDER FALLBACK ──────────────────────────────────────────────
        const UNSAFE = [/\bkill\b/i, /\bterror\b/i, /\bweapon/i];
        let lastError: unknown;

        for (const provider of PROVIDERS) {

            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    console.log(`[Provider] ${provider.name} (deneme ${attempt + 1})`);
                    const aiStart = Date.now();
                    const result  = await provider.generateResponse(messages, systemPrompt);
                    const aiTime  = Date.now() - aiStart;

                    if (!result?.text?.trim()) {
                        console.warn(`[Provider] ${provider.name} boş yanıt`);
                        break;
                    }

                    // Güvenlik filtresi
                    let response = result.text;
                    for (const p of UNSAFE) response = response.replace(p, "[redacted]");

                    // Cache'e ekle
                    setCache(username, message, response);

                    console.log(
                        `[OK] ${provider.name} | AI: ${aiTime}ms | Toplam: ${Date.now() - t0}ms`
                    );

                    return {
                        response,
                        provider : result.provider,
                        metadata : {
                            processingTime : Date.now() - t0,
                            dbTime,
                            ragTime,
                            aiTime,
                            blocksUsed     : finalBlocks.length,
                            cached         : false,
                        },
                    };
                } catch (err: any) {
                    lastError = err;
                    const msg        = String(err?.message || err || "").toLowerCase();
                    const isRateLimit = msg.includes("429") || msg.includes("rate") || msg.includes("quota");

                    console.warn(`[Error] ${provider.name}: ${msg}`);

                    // Log to system for Vercel logs visibility
                    if (isRateLimit) {
                        console.error(`[AI_SYSTEM] ${provider.name} RATE LIMITED. Key rotation moving to next key.`);
                    } else {
                        console.error(`[AI_SYSTEM] ${provider.name} FAILED: ${msg}. Stack: ${err?.stack || 'no stack'}`);
                    }

                    if (isRateLimit && attempt === 0) {
                        await new Promise((r) => setTimeout(r, 1500));
                    } else {
                        break;
                    }
                }
            }
        }

        // ── 8. GRACEFUL FALLBACK ──────────────────────────────────────────────
        console.error("[Critical] Tüm providerlar başarısız");
        return {
            response : "Şu an sistemde yoğunluk var, biraz sonra tekrar deneyin 😊",
            error    : "All providers failed",
            metadata : {
                processingTime : Date.now() - t0,
                error          : (lastError as any)?.message || "Unknown",
            },
        };

    } catch (err) {
        console.error("[Critical Error]", err);
        return {
            error    : "Unexpected error in AI system",
            metadata : { processingTime: Date.now() - t0 },
        };
    }
}

// Backward compat
export const getGeminiResponse = getSmartAIResponse;

// ================================
// BOOKING INTENT DETECTION (değişmedi)
// ================================

export function detectBookingIntent(
    message: string
): { isBookingIntent: boolean; confidence: number } {
    const bookingKw = [
        "book","schedule","appointment","meeting","meet","call","chat",
        "discuss","consultation","session","time","availability","available",
        "calendar","slot","zoom","google meet","teams",
        "randevu","görüşme","toplantı","buluşma","iletişim","konuşabilir",
        "müsait","zaman","ayırabilir","takvim","görüşelim",
    ];
    const actionKw = [
        "want to","would like","can i","can we","let's","need to","looking to","interested in",
        "istiyorum","isterim","yapabilir miyiz","görüşebilir miyiz","müsait mi",
        "nasıl","var mı","mümkün mü",
    ];

    const lower = message.toLowerCase();
    let kwMatches = 0;
    let hasAction = false;

    for (const kw of bookingKw) if (lower.includes(kw)) kwMatches++;
    for (const ak of actionKw) if (lower.includes(ak)) { hasAction = true; break; }

    let confidence = kwMatches * 20 + (hasAction ? 35 : 0);
    if (lower.includes("?")) confidence += 10;
    confidence = Math.min(confidence, 100);

    return { isBookingIntent: confidence >= 45, confidence };
}