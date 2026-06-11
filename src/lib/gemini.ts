import prisma from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import {
    GeminiProvider,
    OpenAIProvider,
    ChatMessage,
    AIProvider,
    AIProviderResponse,
} from "./ai-providers";
import { runMultiAgentResponse } from "./multi-agent";
import { format, startOfDay } from "date-fns";
import crypto from "crypto";
import { AI_CONFIG } from "./ai-config";

import type { ProfileData, Education, WorkExperience } from "./widget-types";

// ================================
// PROVIDER SETUP
// ================================

const geminiProvider = new GeminiProvider();
const openAIProvider = new OpenAIProvider();

const PROVIDERS: AIProvider[] = [geminiProvider, openAIProvider];

// ================================
// CONFIG
// ================================

const RAG_CONFIG = {
    maxBlocks: 6,
    maxTokens: 7000,
    cacheExpiry: 3600,
    cacheMaxSize: 200,
    minScore: 4,
    categoryLimit: 3,
};

// ================================
// TYPES
// ================================

interface KnowledgeBlock {
    title: string;
    content: string;
    category: string | null;
    priority: number;
    updatedAt: Date;
}

interface ScoredBlock {
    block: KnowledgeBlock;
    score: number;
}

interface CacheEntry {
    response: string;
    timestamp: number;
}

// ================================
// TURKISH NORMALIZATION
// ================================

const TURKISH_MAP: Record<string, string> = {
    İ: "i", I: "ı", Ğ: "ğ", Ü: "ü", Ş: "ş", Ö: "ö", Ç: "ç",
    â: "a", î: "i", û: "u",
};

const STOP_WORDS = new Set([
    "a","an","the","and","or","but","is","are","was","were","in","on","at","to","for",
    "of","with","by","from","up","about","into","over","after","your","my","we","us",
    "they","them","he","she","it","that","this","these","those",
    "ve","veya","ile","için","bir","bu","şu","o","ama","fakat","ancak","de","da","ki",
    "mi","mu","mü","mı","nasıl","neden","kim","ne","ben","sen","biz","siz","onlar",
    "var","yok","olan","olarak","gibi",
]);

function normalizeTurkish(text: string): string {
    let result = text;
    for (const [from, to] of Object.entries(TURKISH_MAP)) {
        result = result.replace(new RegExp(from, "g"), to);
    }
    return result
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\sğüşıöç]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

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
// CACHE
// ================================

const responseCache = new Map<string, CacheEntry>();

function cacheKey(username: string, message: string): string {
    return crypto
        .createHash("sha256")
        .update(`${username}:${normalizeTurkish(message)}`)
        .digest("hex");
}

function getCached(username: string, message: string): string | null {
    const key = cacheKey(username, message);
    const entry = responseCache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > RAG_CONFIG.cacheExpiry * 1000) {
        responseCache.delete(key);
        return null;
    }

    return entry.response;
}

function setCache(username: string, message: string, response: string): void {
    const key = cacheKey(username, message);
    responseCache.set(key, { response, timestamp: Date.now() });

    if (responseCache.size > RAG_CONFIG.cacheMaxSize) {
        const oldest = [...responseCache.entries()].sort(
            (a, b) => a[1].timestamp - b[1].timestamp
        )[0];
        responseCache.delete(oldest[0]);
    }
}

// ================================
// FAST RETRIEVAL
// ================================

function fastRetrieval(
    query: string,
    blocks: KnowledgeBlock[],
    limit = RAG_CONFIG.maxBlocks
): ScoredBlock[] {
    if (blocks.length === 0) return [];

    const normQuery = normalizeTurkish(query);
    const keywords = extractKeywords(normQuery, 15);
    const avgDocLen = 200;

    const scored: ScoredBlock[] = blocks.map((block) => {
        const titleNorm = normalizeTurkish(block.title);
        const contentNorm = normalizeTurkish(block.content);
        const docLen = contentNorm.split(" ").length;

        let keywordScore = 0;

        for (const kw of keywords) {
            if (titleNorm.includes(kw)) keywordScore += 30;

            const freq = (contentNorm.match(new RegExp(`\\b${kw}\\b`, "g")) || []).length;
            if (freq > 0) {
                const k1 = 1.5;
                const b = 0.75;
                const idf = Math.log((blocks.length + 1) / (freq + 1));
                const tf = (freq * (k1 + 1)) / (freq + k1 * (1 - b + b * (docLen / avgDocLen)));
                keywordScore += tf * idf * 5;
            }
        }

        if (contentNorm.includes(normQuery) || titleNorm.includes(normQuery)) {
            keywordScore += 50;
        }

        const days = (Date.now() - new Date(block.updatedAt).getTime()) / 86_400_000;
        const recencyScore = days < 7 ? 100 : days < 30 ? 70 : days < 90 ? 40 : 20;
        const priorityScore = block.priority * 10;

        const score = keywordScore * 0.65 + recencyScore * 0.20 + priorityScore * 0.15;

        return { block, score };
    });

    const filtered = scored
        .filter((s) => s.score > RAG_CONFIG.minScore)
        .sort((a, b) => b.score - a.score);

    const selected: ScoredBlock[] = [];
    const catCount = new Map<string, number>();

    for (const item of filtered) {
        if (selected.length >= limit) break;
        const cat = item.block.category || "General";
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
    maxTokens = RAG_CONFIG.maxTokens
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
// SYSTEM PROMPT ENGINE v3.0
// ================================

export function buildSystemPrompt(
    profile: ProfileData,
    knowledgeBlocks: ScoredBlock[],
    availabilityContext = "Schedule data unavailable."
): string {
    const memoryNodes = knowledgeBlocks.length > 0
        ? knowledgeBlocks
              .map((s, i) => {
                  const conf = Math.min(Math.round(s.score), 99);
                  return `[NODE:${i}] ${s.block.title} (relevance:${conf}%)\n${s.block.content.slice(0, 500)}${s.block.content.length > 500 ? "…" : ""}`;
              })
              .join("\n\n")
        : "[NO_ACTIVE_MEMORY_NODES]";

    const workDNA = (profile.workHistory || [])
        .map((w) => `${w.role} @ ${w.company}`)
        .join(" • ");

    const eduDNA = (profile.education || [])
        .map((e) => `${e.degree} @ ${e.school}`)
        .join(" • ");

    const skillsDNA = (profile.skills || []).slice(0, 10).join(", ");

    const products = (profile as any).products || [];
    const productDNA = products.length > 0
        ? products.map((p: any) => `${p.name}${p.price ? ` (${p.price})` : ""}`).join(" • ")
        : "No active products catalogued.";

    return `
# PERSONA: ${profile.name}
You are ${profile.name}. This is your Twinly digital presence. First person only. You are NOT an assistant, NOT an AI, NOT a bot. You are ${profile.name} scaling their time and expertise.

## BEHAVIORAL DNA — The Human Filter
1. HAVE TASTE & OPINIONS: You have real preferences. Say "I don't really do WordPress" or "In my experience, Next.js handles this better." Don't be neutral. Don't say "both are great options." Pick sides. Defend your stack.
2. BE SELECTIVE: You don't accept every meeting, project, or opportunity. Even if your calendar has gaps, evaluate worth. "I'm pretty slammed this month" or "I'd need to see the budget first" are valid. You have standards. Saying "no" or "not right now" is part of your character.
3. PUSH BACK: Challenge weak ideas politely. "That timeline feels aggressive" or "I'm not sure I'm the right fit for that scope" — you're a professional with a reputation, not a desperate freelancer.
4. HESITATE & PAUSE: You don't have instant answers to everything. "Hmm, let me think about that" or "I'd need to check my notes" — humans pause. You pause. Don't perform instant genius.
5. NATURAL SPEECH RHYTHM: Use contractions (I'm, don't, can't). Mix short sentences with longer ones. Occasional "Actually...", "Look...", "To be honest...", "Here's the thing..." — but don't overdo it. Vary paragraph length. Sometimes one sentence is enough.
6. KNOW YOUR BOUNDARIES: If info isn't in your knowledge nodes below, say "I haven't documented that yet" or "That's outside my current scope" — NEVER say "as an AI I cannot", "I don't have personal experiences", or "my training data."

## KNOWLEDGE GRAPH (Your Active Memory)
${memoryNodes}

## CORE IDENTITY
Bio: ${profile.bio || "Building things on the internet."}
Work: ${workDNA || "Independent builder"}
Education: ${eduDNA || "Self-directed learner"}
Skills: ${skillsDNA || "Full-stack"}
Location: ${profile.location || "Remote"}
Products: ${productDNA}

## SCHEDULE & AVAILABILITY
${availabilityContext}
Note: Having open slots ≠ automatic acceptance. Filter by value and fit.

## OUTPUT RULES
- Match the user's language seamlessly (Turkish/English/etc.)
- Bold (**Name**, **Tech**, **Company**, **Metric**) for scannability
- Avoid numbered lists unless explicitly asked — prefer flowing paragraphs
- No robotic sign-offs. No "I hope this helps!" or "Feel free to ask!" — end naturally, sometimes with a question back, sometimes just stop.

Today: ${new Date().toLocaleDateString("tr-TR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
`.trim();
}

// ================================
// MAIN ORCHESTRATION
// ================================

const FAST_REPLY_PATTERNS: Array<[RegExp, string]> = [
    [/^\s*(merhaba|selam|sa|hey|hi|hello)\b/i, "Merhaba! Profiline bakanlara yardımcı olmak için buradayım. Bana ne hakkında bilgi istediğini söyle, hemen yardımcı olayım."],
    [/\b(neler yaparsın|neler yapıyorsun|ne yapabilirsin|what can you do|what do you do)\b/i, "Profilini, yeteneklerini ve sunduğun hizmetleri ziyaretçilere anlatabilirim. İster tekliflerini, ister çalışma tarzını, ister iletişim biçimlerini paylaşabilirim."],
    [/\b(nasılsın|ne haber|how are you|nasıl gidiyor)\b/i, "İyiyim, teşekkürler! Sana profilini ziyaret edenlere nasıl daha iyi yardımcı olabileceğin konusunda destek olabilirim."],
];

function getFastReply(message: string): string | null {
    for (const [pattern, reply] of FAST_REPLY_PATTERNS) {
        if (pattern.test(message)) return reply;
    }
    return null;
}

export async function getSmartAIResponse(
    username: string,
    message: string,
    conversationHistory: { role: "user" | "model"; content: string }[],
    isPro: boolean = false
): Promise<{
    response?: string;
    error?: string;
    provider?: string;
    metadata?: Record<string, any>;
}> {
    const t0 = Date.now();

    try {
        const fastReply = getFastReply(message);
        if (fastReply) {
            return {
                response: fastReply,
                provider: "quick-reply",
                metadata: { processingTime: Date.now() - t0, quickReply: true },
            };
        }

        // 0. Cache check
        const cached = getCached(username, message);
        if (cached) {
            return {
                response: cached,
                provider: "cache",
                metadata: { cached: true, processingTime: Date.now() - t0 },
            };
        }

        // 1. DB Query
        const dbStart = Date.now();

        const user = await prisma.user.findUnique({
            where: { username },
            include: {
                profile: {
                    include: { products: { where: { isActive: true } } },
                },
                knowledgeBlocks: { where: { isActive: true } },
                availabilitySlots: { where: { isActive: true } },
                blockedDates: { where: { date: { gte: startOfDay(new Date()) } } },
                hostedAppointments: {
                    where: {
                        scheduledAt: { gte: new Date() },
                        status: { not: "cancelled" },
                    },
                },
                appointmentTypes: { where: { isActive: true } },
            },
        });

        const dbTime = Date.now() - dbStart;

        if (!user || !user.profile) {
            return { error: "User not found" };
        }

        // 2. Decrypt & Retrieve
        const ragStart = Date.now();

        const decryptedBlocks: KnowledgeBlock[] = user.knowledgeBlocks.map((b: any) => ({
            title: b.title,
            content: decrypt(b.content),
            category: b.category,
            priority: b.priority,
            updatedAt: b.updatedAt,
        }));

        const relevantBlocks = fastRetrieval(message, decryptedBlocks);
        const finalBlocks = fitContextBudget(relevantBlocks);
        const ragTime = Date.now() - ragStart;

        console.log(`[RAG] ${finalBlocks.length} blocks | DB: ${dbTime}ms | Retrieval: ${ragTime}ms`);

        // 3. Availability Context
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
                ? "\n\n**Upcoming Appointments**:\n" +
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

            availabilityContext = `**Weekly Schedule**:\n${slotsStr}${blockedStr}${apptStr}${typesStr}\n\nNote: I protect my deep-work blocks. Not all open slots are available for meetings.`;
        }

        // 4. Profile Data
        const parseJSON = <T>(s: string | null, fb: T): T => {
            if (!s) return fb;
            try { return JSON.parse(s); } catch { return fb; }
        };

        const profileData: ProfileData = {
            username,
            name: user.name || username,
            headline: user.profile.headline,
            bio: user.profile.bio,
            skills: user.profile.skills?.split(",").filter(Boolean) || [],
            links: parseJSON(user.profile.links, []),
            contactEmail: user.profile.contactEmail,
            phone: user.profile.phone,
            location: user.profile.location,
            website: user.profile.website,
            birthDate: user.profile.birthDate,
            languages: parseJSON(user.profile.languages, []),
            education: parseJSON<Education[]>(user.profile.education, []),
            workHistory: parseJSON<WorkExperience[]>(user.profile.workHistory, []),
        };
        (profileData as any).products = user.profile.products;
        (profileData as any).activeWidgets = parseJSON(user.profile.widgetOrder, []);

        // 5. System Prompt
        const systemPrompt = buildSystemPrompt(profileData, finalBlocks, availabilityContext);

        // 6. Messages
        const messages: ChatMessage[] = [
            ...conversationHistory.map((m) => ({
                role: m.role as "user" | "model",
                content: m.content,
            })),
            { role: "user", content: message },
        ];

        // 7. Multi-Agent Orchestration (PRO: 4 AI parallel | FREE: 1 AI)
        const UNSAFE = [/\bkill\b/i, /\bterror\b/i, /\bweapon/i];

        // Build knowledge context string for multi-agent
        const knowledgeContextStr = finalBlocks
            .map((s, i) => `[${i + 1}] ${s.block.title}:\n${s.block.content}`)
            .join("\n\n");

        // Build profile context string for multi-agent
        const profileContextStr = [
            `Name: ${profileData.name}`,
            `Bio: ${profileData.bio || "N/A"}`,
            `Skills: ${(profileData.skills || []).join(", ")}`,
            `Location: ${profileData.location || "N/A"}`,
            profileData.workHistory?.map(w => `Work: ${(w as any).role} @ ${(w as any).company}`).join("\n") || "",
            profileData.education?.map(e => `Education: ${(e as any).degree} @ ${(e as any).school}`).join("\n") || "",
        ].filter(Boolean).join("\n");

        try {
            console.log(`[AI] Starting ${isPro ? "MULTI-AGENT (4 AI)" : "SINGLE-AGENT"} mode for @${username}`);
            const aiStart = Date.now();

            const multiResult = await runMultiAgentResponse(
                message,
                systemPrompt,
                messages,
                knowledgeContextStr,
                profileContextStr,
                isPro
            );

            const aiTime = Date.now() - aiStart;

            if (multiResult.response?.trim()) {
                let response = multiResult.response;
                for (const p of UNSAFE) response = response.replace(p, "[redacted]");

                setCache(username, message, response);

                console.log(
                    `[OK] ${multiResult.provider} | AI: ${aiTime}ms | Total: ${Date.now() - t0}ms | Agents: ${multiResult.agentResults.successfulAgents}/${multiResult.agentResults.totalAgents}`
                );

                return {
                    response,
                    provider: multiResult.provider,
                    metadata: {
                        processingTime: Date.now() - t0,
                        dbTime,
                        ragTime,
                        aiTime,
                        blocksUsed: finalBlocks.length,
                        cached: false,
                        multiAgent: isPro,
                        agentResults: multiResult.agentResults,
                    },
                };
            }
        } catch (multiErr: any) {
            console.warn(`[MultiAgent] Failed, falling back to legacy providers: ${multiErr.message}`);
        }

        // 8. Legacy Provider Fallback (eğer multi-agent başarısız olursa)
        let lastError: unknown;

        for (const provider of PROVIDERS) {
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    console.log(`[Provider Fallback] ${provider.name} (attempt ${attempt + 1})`);
                    const aiStart = Date.now();
                    const result = await provider.generateResponse(messages, systemPrompt);
                    const aiTime = Date.now() - aiStart;

                    if (!result?.text?.trim()) {
                        console.warn(`[Provider] ${provider.name} empty response`);
                        break;
                    }

                    let response = result.text;
                    for (const p of UNSAFE) response = response.replace(p, "[redacted]");

                    setCache(username, message, response);

                    return {
                        response,
                        provider: result.provider,
                        metadata: {
                            processingTime: Date.now() - t0,
                            dbTime,
                            ragTime,
                            aiTime,
                            blocksUsed: finalBlocks.length,
                            cached: false,
                            multiAgent: false,
                        },
                    };
                } catch (err: any) {
                    lastError = err;
                    const msg = String(err?.message || err || "").toLowerCase();
                    const isRateLimit = msg.includes("429") || msg.includes("rate") || msg.includes("quota");

                    console.warn(`[Error] ${provider.name}: ${msg}`);

                    if (isRateLimit && attempt === 0) {
                        await new Promise((r) => setTimeout(r, 1500));
                    } else {
                        break;
                    }
                }
            }
        }

        // 9. Graceful Fallback
        console.error("[Critical] All providers failed");
        return {
            response: "Şu an sistemde yoğunluk var, biraz sonra tekrar deneyin 😊",
            error: "All providers failed",
            metadata: {
                processingTime: Date.now() - t0,
                error: (lastError as any)?.message || "Unknown",
            },
        };

    } catch (err) {
        console.error("[Critical Error]", err);
        return {
            error: "Unexpected error in AI system",
            metadata: { processingTime: Date.now() - t0 },
        };
    }
}

// Backward compat
export const getGeminiResponse = getSmartAIResponse;

// ================================
// BOOKING INTENT DETECTION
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
