import { ChatMessage, keyMetrics } from "./ai-providers";
import { AI_CONFIG } from "./ai-config";

// Agent-specific API keys — her agent kendi key'ini kullanır
export const AGENT_KEYS = {
    // Agent 1: Ana response agent (mevcut key)
    RESPONDER: AI_CONFIG.GEMINI.API_KEYS[0] || "AIzaSyB8nsbRytp_2oILqr7SE66_gyJepefxikg",
    // Agent 2: Knowledge deep reader
    KNOWLEDGE: "AIzaSyAMya7UAsQd_8VfhmYEvloC3FCuSbadEIE",
    // Agent 3: Persona & tone agent
    PERSONA: "AIzaSyB8nsbRytp_2oILqr7SE66_gyJepefxikg",
    // Agent 4: Context & synthesis agent
    SYNTHESIZER: "AIzaSyAMya7UAsQd_8VfhmYEvloC3FCuSbadEIE",
};

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL_NAME = AI_CONFIG.GEMINI.MODEL_NAME || "gemini-2.5-flash";

// ================================
// AGENT TYPES
// ================================

interface AgentResult {
    agentName: string;
    response: string;
    duration: number;
    success: boolean;
    error?: string;
}

interface MultiAgentResponse {
    response: string;
    provider: string;
    agentResults: {
        totalAgents: number;
        successfulAgents: number;
        totalDuration: number;
        agents: string[];
    };
}

// ================================
// RAW GEMINI CALL (lightweight)
// ================================

async function callGeminiAgent(
    apiKey: string,
    messages: ChatMessage[],
    systemInstruction: string,
    agentRole: string = "Specialized Agent",
    timeoutMs = 25000
): Promise<string> {
    // Metrik başlat veya güncelle
    const metricId = `agent_${agentRole.replace(/\s+/g, "_").toLowerCase()}`;
    if (!keyMetrics[metricId]) {
        keyMetrics[metricId] = {
            index: Object.keys(keyMetrics).length,
            key: apiKey,
            role: agentRole,
            requests: 0,
            errors: 0,
            lastStatus: "active",
            lastUsed: new Date(),
        };
    }
    keyMetrics[metricId].requests++;
    keyMetrics[metricId].lastUsed = new Date();

    const contents: any[] = [];

    for (const m of messages) {
        if (m.role === "system") continue;
        contents.push({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.content }],
        });
    }

    const requestBody: any = {
        contents,
        generationConfig: {
            maxOutputTokens: 4096,
            temperature: 0.4,
        },
        systemInstruction: {
            parts: [{ text: systemInstruction }],
        },
    };

    const url = `${GEMINI_API_BASE}/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
            signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
            const errorBody = await response.text().catch(() => "");
            const status = response.status;
            
            keyMetrics[metricId].errors++;
            keyMetrics[metricId].lastStatus = status === 429 ? "rate_limited" : "error";
            keyMetrics[metricId].errorMessage = `HTTP ${status}: ${errorBody.slice(0, 100)}`;
            
            throw new Error(`HTTP ${response.status}: ${errorBody.slice(0, 200)}`);
        }

        const data = await response.json();
        const candidate = data?.candidates?.[0];
        if (candidate?.content?.parts) {
            keyMetrics[metricId].lastStatus = "active";
            keyMetrics[metricId].errorMessage = undefined;
            return candidate.content.parts.map((p: any) => p.text || "").join("");
        }

        throw new Error("Empty response from Gemini agent");
    } catch (error: any) {
        clearTimeout(timeout);
        
        keyMetrics[metricId].errors++;
        keyMetrics[metricId].lastStatus = "error";
        keyMetrics[metricId].errorMessage = error.message || "Unknown error";
        
        throw error;
    }
}

// ================================
// AGENT DEFINITIONS
// ================================

/**
 * Agent 1: KNOWLEDGE AGENT
 * Knowledge base'i derinlemesine okur ve soruyla ilgili bilgileri çıkarır
 */
async function knowledgeAgent(
    query: string,
    knowledgeContext: string,
    messages: ChatMessage[]
): Promise<AgentResult> {
    const t0 = Date.now();
    try {
        const systemPrompt = `Sen bir bilgi çıkarma uzmanısın. Sana verilen knowledge base'den kullanıcının sorusuyla en alakalı bilgileri bul ve özetle.

KNOWLEDGE BASE:
${knowledgeContext}

KURALLAR:
- Sadece knowledge base'deki bilgileri kullan
- Soruyla alakalı TÜM detayları çıkar
- Tarihleri, sayıları, isimleri kesinlikle doğru aktar
- Eğer bilgi yoksa "BİLGİ YOK" de
- Kısa ve öz ol, maksimum 300 kelime
- Türkçe veya İngilizce — sorunun dilinde yanıtla`;

        const agentMessages: ChatMessage[] = [
            { role: "user", content: `Kullanıcı sorusu: "${query}"\n\nBu soruyla ilgili knowledge base'deki tüm bilgileri çıkar.` },
        ];

        const response = await callGeminiAgent(AGENT_KEYS.KNOWLEDGE, agentMessages, systemPrompt, "Knowledge Agent");
        return {
            agentName: "Knowledge",
            response,
            duration: Date.now() - t0,
            success: true,
        };
    } catch (error: any) {
        console.error(`[Agent:Knowledge] Error: ${error.message}`);
        return {
            agentName: "Knowledge",
            response: "",
            duration: Date.now() - t0,
            success: false,
            error: error.message,
        };
    }
}

/**
 * Agent 2: PERSONA AGENT
 * Profil sahibinin kişiliğini, tonunu ve tarzını analiz eder
 */
async function personaAgent(
    query: string,
    profileContext: string,
    messages: ChatMessage[]
): Promise<AgentResult> {
    const t0 = Date.now();
    try {
        const systemPrompt = `Sen bir kişilik ve ton analiz uzmanısın. Verilen profil bilgilerine göre bu kişinin nasıl konuşacağını, hangi tonda yanıt vereceğini belirle.

PROFİL BİLGİLERİ:
${profileContext}

KURALLAR:
- Bu kişinin mesleki geçmişine, becerilerine ve biyografisine göre konuşma tarzını belirle
- Resmi mi yoksa samimi mi konuşur?
- Teknik terimler kullanır mı?
- Hangi konularda uzman olduğunu vurgula
- Kısa bir "kişilik rehberi" oluştur (maksimum 200 kelime)
- Bu kişi olarak soruya nasıl yaklaşılacağını öner`;

        const agentMessages: ChatMessage[] = [
            { role: "user", content: `Kullanıcı sorusu: "${query}"\n\nBu kişi bu soruya nasıl yaklaşır? Ton ve tarz rehberi oluştur.` },
        ];

        const response = await callGeminiAgent(AGENT_KEYS.PERSONA, agentMessages, systemPrompt, "Persona Agent");
        return {
            agentName: "Persona",
            response,
            duration: Date.now() - t0,
            success: true,
        };
    } catch (error: any) {
        console.error(`[Agent:Persona] Error: ${error.message}`);
        return {
            agentName: "Persona",
            response: "",
            duration: Date.now() - t0,
            success: false,
            error: error.message,
        };
    }
}

/**
 * Agent 3: CONTEXT AGENT
 * Konuşma geçmişini analiz eder ve bağlamı çıkarır
 */
async function contextAgent(
    query: string,
    conversationHistory: ChatMessage[]
): Promise<AgentResult> {
    const t0 = Date.now();
    try {
        const historyText = conversationHistory
            .slice(-10)
            .map(m => `${m.role === "user" ? "Kullanıcı" : "AI"}: ${m.content}`)
            .join("\n");

        const systemPrompt = `Sen bir konuşma bağlamı analiz uzmanısın. Verilen konuşma geçmişini analiz et.

KURALLAR:
- Konuşmanın ana konusunu belirle
- Kullanıcının asıl niyetini anla
- Daha önce konuşulan konuları özetle
- Yanıtta nelere dikkat edilmesi gerektiğini belirt
- Maksimum 200 kelime
- Eğer geçmiş yoksa "İLK MESAJ" de`;

        const agentMessages: ChatMessage[] = [
            { role: "user", content: `Yeni soru: "${query}"\n\nKonuşma geçmişi:\n${historyText || "Geçmiş yok — ilk mesaj"}\n\nBağlam analizi yap.` },
        ];

        const response = await callGeminiAgent(AGENT_KEYS.RESPONDER, agentMessages, systemPrompt, "Context Agent");
        return {
            agentName: "Context",
            response,
            duration: Date.now() - t0,
            success: true,
        };
    } catch (error: any) {
        console.error(`[Agent:Context] Error: ${error.message}`);
        return {
            agentName: "Context",
            response: "",
            duration: Date.now() - t0,
            success: false,
            error: error.message,
        };
    }
}

/**
 * Agent 4: SYNTHESIZER AGENT
 * Diğer 3 agentin sonuçlarını birleştirip final yanıtı oluşturur
 */
async function synthesizerAgent(
    query: string,
    mainSystemPrompt: string,
    messages: ChatMessage[],
    knowledgeResult: string,
    personaResult: string,
    contextResult: string
): Promise<AgentResult> {
    const t0 = Date.now();
    try {
        const enrichedPrompt = `${mainSystemPrompt}

## MULTI-AGENT ENRİCHED DATA

### Knowledge Agent Findings:
${knowledgeResult || "No additional knowledge found."}

### Persona Analysis:
${personaResult || "Use default persona."}

### Conversation Context:
${contextResult || "First message — no prior context."}

## SYNTHESIS RULES:
- Knowledge Agent'ın bulduğu bilgileri yanıtına entegre et
- Persona Agent'ın belirlediği ton ve tarzda konuş
- Context Agent'ın bağlam analizini dikkate al
- Doğal ve akıcı bir yanıt oluştur — asla "agent" veya "analiz" kelimelerini kullanma
- Sanki tek bir kişi konuşuyormuş gibi doğal ol`;

        const response = await callGeminiAgent(AGENT_KEYS.SYNTHESIZER, messages, enrichedPrompt, "Synthesizer Agent", 30000);
        return {
            agentName: "Synthesizer",
            response,
            duration: Date.now() - t0,
            success: true,
        };
    } catch (error: any) {
        console.error(`[Agent:Synthesizer] Error: ${error.message}`);
        return {
            agentName: "Synthesizer",
            response: "",
            duration: Date.now() - t0,
            success: false,
            error: error.message,
        };
    }
}

// ================================
// MAIN ORCHESTRATOR
// ================================

export async function runMultiAgentResponse(
    query: string,
    mainSystemPrompt: string,
    messages: ChatMessage[],
    knowledgeContext: string,
    profileContext: string,
    isPro: boolean
): Promise<MultiAgentResponse> {
    const t0 = Date.now();

    // ================================
    // FREE USERS: Single AI (sadece 1 agent)
    // ================================
    if (!isPro) {
        console.log("[MultiAgent] FREE user → single agent mode");
        try {
            const response = await callGeminiAgent(
                AGENT_KEYS.RESPONDER,
                messages,
                mainSystemPrompt,
                "FREE Agent",
                30000
            );
            return {
                response,
                provider: "Gemini (Single)",
                agentResults: {
                    totalAgents: 1,
                    successfulAgents: 1,
                    totalDuration: Date.now() - t0,
                    agents: ["Responder"],
                },
            };
        } catch (error: any) {
            console.error("[MultiAgent] Single agent failed:", error.message);
            throw error;
        }
    }

    // ================================
    // PRO USERS: 4 AI Parallel Orchestration
    // ================================
    console.log("[MultiAgent] PRO user → 4-agent parallel mode");

    // Phase 1: Run Knowledge, Persona, Context agents IN PARALLEL
    const phase1Start = Date.now();
    const [knowledgeRes, personaRes, contextRes] = await Promise.allSettled([
        knowledgeAgent(query, knowledgeContext, messages),
        personaAgent(query, profileContext, messages),
        contextAgent(query, messages),
    ]);

    const knowledgeData = knowledgeRes.status === "fulfilled" ? knowledgeRes.value : { agentName: "Knowledge", response: "", duration: 0, success: false };
    const personaData = personaRes.status === "fulfilled" ? personaRes.value : { agentName: "Persona", response: "", duration: 0, success: false };
    const contextData = contextRes.status === "fulfilled" ? contextRes.value : { agentName: "Context", response: "", duration: 0, success: false };

    const phase1Duration = Date.now() - phase1Start;
    console.log(`[MultiAgent] Phase 1 complete in ${phase1Duration}ms | Knowledge: ${knowledgeData.success} | Persona: ${personaData.success} | Context: ${contextData.success}`);

    // Phase 2: Synthesizer combines all results
    const synthResult = await synthesizerAgent(
        query,
        mainSystemPrompt,
        messages,
        knowledgeData.response,
        personaData.response,
        contextData.response
    );

    const totalDuration = Date.now() - t0;
    const successfulAgents = [knowledgeData, personaData, contextData, synthResult].filter(a => a.success).length;

    console.log(`[MultiAgent] ✅ Complete in ${totalDuration}ms | ${successfulAgents}/4 agents succeeded`);

    // Eğer synthesizer başarısız olduysa, fallback olarak direkt yanıt ver
    if (!synthResult.success || !synthResult.response.trim()) {
        console.warn("[MultiAgent] Synthesizer failed, falling back to direct response");
        const fallbackResponse = await callGeminiAgent(
            AGENT_KEYS.RESPONDER,
            messages,
            mainSystemPrompt,
            "PRO Fallback Agent",
            30000
        );
        return {
            response: fallbackResponse,
            provider: "Gemini (Fallback)",
            agentResults: {
                totalAgents: 4,
                successfulAgents,
                totalDuration,
                agents: ["Knowledge", "Persona", "Context", "Synthesizer(fallback)"],
            },
        };
    }

    return {
        response: synthResult.response,
        provider: "Gemini (Multi-Agent)",
        agentResults: {
            totalAgents: 4,
            successfulAgents,
            totalDuration,
            agents: ["Knowledge", "Persona", "Context", "Synthesizer"],
        },
    };
}
