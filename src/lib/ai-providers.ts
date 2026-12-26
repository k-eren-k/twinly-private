// SDK KALDIRILDI — Doğrudan Gemini REST API kullanıyoruz (fetch failed hatası çözümü)
import OpenAI from "openai";
import { Ollama } from "ollama";
import { AI_CONFIG } from "./ai-config";

export interface AIProviderResponse {
    text: string;
    provider: "Gemini" | "OpenAI" | "Ollama" | "GemBot";
    modelUsed?: string;
}

export interface ChatMessage {
    role: "user" | "model" | "system";
    content: string;
}

export interface GenerateOptions {
    maxOutputTokens?: number;
    timeoutMs?: number;
}

export interface AIProvider {
    name: string;
    generateResponse(
        messages: ChatMessage[],
        systemInstruction?: string,
        options?: GenerateOptions
    ): Promise<AIProviderResponse>;
}

// --- Health Tracking ---
export interface KeyMetric {
    index: number;
    key: string;
    role: string;
    requests: number;
    errors: number;
    lastStatus: "active" | "error" | "rate_limited";
    lastUsed: Date;
    errorMessage?: string;
}

export const keyMetrics: Record<string, KeyMetric> = {};

// ============================================================
// Gemini Provider — HAM FETCH (SDK yok, fetch failed bypass)
// ============================================================
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export class GeminiProvider implements AIProvider {
    name = "Gemini";
    private currentKeyIndex = 0;

    static getMetrics() {
        return Object.values(keyMetrics);
    }

    private getKey(): string | null {
        const keys = AI_CONFIG.GEMINI.API_KEYS;
        if (keys.length === 0) return null;

        const idx = this.currentKeyIndex % keys.length;
        const key = keys[idx];
        const metricId = `gemini_${idx}`;

        if (!keyMetrics[metricId]) {
            keyMetrics[metricId] = {
                index: idx,
                key: `…${key.slice(-4)}`,
                role: `Gemini Provider ${idx + 1}`,
                requests: 0,
                errors: 0,
                lastStatus: "active",
                lastUsed: new Date(),
            };
        }

        keyMetrics[metricId].lastUsed = new Date();
        keyMetrics[metricId].requests++;
        return key;
    }

    private rotateKey() {
        this.currentKeyIndex++;
    }

    async generateResponse(
        messages: ChatMessage[],
        systemInstruction?: string,
        { maxOutputTokens = 1024, timeoutMs = 15_000 }: GenerateOptions = {}
    ): Promise<AIProviderResponse> {
        const keys = AI_CONFIG.GEMINI.API_KEYS;
        if (keys.length === 0) throw new Error("No Gemini API keys configured");

        let lastError: any;
        const modelName = AI_CONFIG.GEMINI.MODEL_NAME;

        for (let keyAttempt = 0; keyAttempt < keys.length; keyAttempt++) {
            const apiKey = this.getKey();
            if (!apiKey) {
                this.rotateKey();
                continue;
            }

            const idx = this.currentKeyIndex % keys.length;

            // Gemini REST API formatına çevir
            const contents: any[] = [];

            // System instruction ayrı bir part olarak eklenir
            const systemParts: any[] = [];
            if (systemInstruction) {
                systemParts.push({ text: systemInstruction });
            }
            // System role mesajlarını da ekle
            for (const m of messages) {
                if (m.role === "system") {
                    systemParts.push({ text: m.content });
                }
            }

            // user/model mesajlarını contents dizisine dönüştür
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
                    maxOutputTokens,
                    temperature: 0.2,
                    topP: 0.85,
                    topK: 40,
                },
            };

            // Force JSON output if the instruction requires it
            if (systemInstruction && systemInstruction.includes("JSON")) {
                requestBody.generationConfig.responseMimeType = "application/json";
            }

            // systemInstruction alanı — Gemini v1beta destekliyor
            if (systemParts.length > 0) {
                requestBody.systemInstruction = {
                    parts: systemParts,
                };
            }

            const url = `${GEMINI_API_BASE}/${modelName}:generateContent?key=${apiKey}`;

            // 2 deneme: ilk başarısızsa tekrar dene
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    console.log(`[Gemini REST] key=${idx} attempt=${attempt + 1} model=${modelName}`);

                    const controller = new AbortController();
                    const timeout = setTimeout(() => controller.abort(), timeoutMs);

                    const response = await fetch(url, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(requestBody),
                        signal: controller.signal,
                    });

                    clearTimeout(timeout);

                    const metricId = `gemini_${idx}`;

                    // HTTP hata durumları
                    if (!response.ok) {
                        const errorBody = await response.text().catch(() => "");
                        const status = response.status;

                        console.error(`[Gemini REST] HTTP ${status}: ${errorBody.slice(0, 500)}`);

                        if (keyMetrics[metricId]) {
                            keyMetrics[metricId].errors++;
                            keyMetrics[metricId].lastStatus = status === 429 ? "rate_limited" : "error";
                            keyMetrics[metricId].errorMessage = `HTTP ${status}`;
                        }

                        // 429 → rate limit, backoff ve tekrar dene
                        if (status === 429 && attempt === 0) {
                            console.warn(`[Gemini REST] Rate limited, backing off 2s...`);
                            await new Promise(r => setTimeout(r, 2000));
                            continue;
                        }

                        // 5xx → geçici sunucu hatası, backoff
                        if (status >= 500 && attempt === 0) {
                            await new Promise(r => setTimeout(r, 1500));
                            continue;
                        }

                        throw new Error(`Gemini API HTTP ${status}: ${errorBody.slice(0, 200)}`);
                    }

                    // Başarılı yanıt
                    const data = await response.json();

                    // Yanıt metnini çıkar
                    let responseText = "";
                    try {
                        const candidate = data?.candidates?.[0];
                        if (candidate?.content?.parts) {
                            responseText = candidate.content.parts
                                .map((p: any) => p.text || "")
                                .join("");
                        }
                    } catch (e) {
                        console.warn("[Gemini REST] Response parse error:", e);
                        responseText = JSON.stringify(data);
                    }

                    if (!responseText.trim()) {
                        // Boş yanıt — safety filter olabilir
                        const blockReason = data?.candidates?.[0]?.finishReason;
                        const safetyBlock = data?.promptFeedback?.blockReason;
                        console.warn(`[Gemini REST] Empty response. finishReason=${blockReason}, safetyBlock=${safetyBlock}`);

                        if (blockReason === "SAFETY" || safetyBlock) {
                            responseText = "Bu soruya güvenlik politikaları nedeniyle yanıt veremiyorum.";
                        } else {
                            throw new Error("Gemini returned empty response");
                        }
                    }

                    if (keyMetrics[metricId]) {
                        keyMetrics[metricId].lastStatus = "active";
                        keyMetrics[metricId].errorMessage = undefined;
                    }

                    console.log(`[Gemini REST] ✅ Success (key=${idx}, ${responseText.length} chars)`);

                    return {
                        text: responseText,
                        provider: "Gemini",
                        modelUsed: modelName,
                    };

                } catch (error: any) {
                    lastError = error;
                    const msg = String(error?.message || error || "").toLowerCase();
                    const isAbort = error?.name === "AbortError" || msg.includes("abort");
                    const isNetwork = msg.includes("fetch failed") || msg.includes("econnrefused") || msg.includes("enotfound") || msg.includes("network");
                    const isRate = msg.includes("429") || msg.includes("rate") || msg.includes("quota");
                    const metricId = `gemini_${idx}`;

                    if (keyMetrics[metricId]) {
                        keyMetrics[metricId].errors++;
                        keyMetrics[metricId].lastStatus = isRate ? "rate_limited" : "error";
                        keyMetrics[metricId].errorMessage = msg.slice(0, 200);
                    }

                    if (isAbort) {
                        console.error(`[Gemini REST] ⏰ TIMEOUT (${timeoutMs}ms) key=${idx}`);
                    } else if (isNetwork) {
                        console.error(`[Gemini REST] 🌐 NETWORK ERROR key=${idx}: ${msg}`);
                    } else {
                        console.error(`[Gemini REST] ❌ ERROR key=${idx} attempt=${attempt + 1}: ${msg}`);
                    }

                    // Ağ/timeout hatasında retry yapmaya değmez, sonraki key'e geç
                    if (isNetwork || isAbort) break;
                    // Rate limit ise bekle ve tekrar dene
                    if (isRate && attempt === 0) {
                        await new Promise(r => setTimeout(r, 2000));
                        continue;
                    }

                    break; // diğer hatalar için tekrar deneme
                }
            }

            // Sonraki key'e geç
            this.rotateKey();
        }

        throw lastError || new Error("All Gemini keys failed");
    }

    /** Gerçek streaming (SSE). İlk parçadan önce hata olursa sıradaki anahtarı dener. */
    async *stream(messages: ChatMessage[], systemInstruction?: string): AsyncGenerator<string> {
        const keys = AI_CONFIG.GEMINI.API_KEYS;
        let lastError: unknown = new Error("No Gemini API keys configured");
        const body = JSON.stringify({
            contents: messages
                .filter((m) => m.role !== "system")
                .map((m) => ({ role: m.role, parts: [{ text: m.content }] })),
            systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
            generationConfig: { maxOutputTokens: 1024, temperature: 0.3 },
        });

        for (const key of keys) {
            let sent = false;
            const controller = new AbortController();
            // Süre her parçada yenilenir: uzun cevap kesilmez, takılan istek iptal olur.
            let timer = setTimeout(() => controller.abort(), 15_000);
            try {
                const res = await fetch(`${GEMINI_API_BASE}/${AI_CONFIG.GEMINI.MODEL_NAME}:streamGenerateContent?alt=sse`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
                    body,
                    signal: controller.signal,
                });
                if (!res.ok || !res.body) throw new Error(`Gemini API HTTP ${res.status}`);

                const reader = res.body.getReader();
                const decoder = new TextDecoder();
                let buffer = "";
                for (;;) {
                    const { done, value } = await reader.read();
                    clearTimeout(timer);
                    timer = setTimeout(() => controller.abort(), 15_000);
                    buffer += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true });
                    const lines = buffer.split("\n");
                    buffer = lines.pop()!;
                    for (const line of lines) {
                        if (!line.startsWith("data:")) continue;
                        const data = JSON.parse(line.slice(5));
                        const text = (data?.candidates?.[0]?.content?.parts ?? [])
                            .map((p: { text?: string }) => p.text || "")
                            .join("");
                        if (text) {
                            sent = true;
                            yield text;
                        }
                    }
                    if (done) break;
                }
                if (!sent) throw new Error("Gemini returned empty response");
                return;
            } catch (error) {
                if (sent) throw error;
                lastError = error;
            } finally {
                clearTimeout(timer);
                controller.abort();
            }
        }
        throw lastError;
    }
}

// --- OpenAI Provider ---
export class OpenAIProvider implements AIProvider {
    name = "OpenAI";

    async generateResponse(
        messages: ChatMessage[],
        systemInstruction?: string
    ): Promise<AIProviderResponse> {
        if (!AI_CONFIG.OPENAI.API_KEY) {
            throw new Error("OpenAI API key missing");
        }

        const openai = new OpenAI({ apiKey: AI_CONFIG.OPENAI.API_KEY });

        const formattedMessages: any[] = [];

        if (systemInstruction) {
            formattedMessages.push({ role: "system", content: systemInstruction });
        }

        messages.forEach(m => {
            formattedMessages.push({
                role: m.role === "model" ? "assistant" : m.role,
                content: m.content
            });
        });

        const completion = await openai.chat.completions.create({
            messages: formattedMessages,
            model: AI_CONFIG.OPENAI.MODEL_NAME,
        });

        return {
            text: completion.choices[0].message.content || "",
            provider: "OpenAI",
            modelUsed: AI_CONFIG.OPENAI.MODEL_NAME,
        };
    }
}

// --- Ollama Provider (Local) ---
export class OllamaProvider implements AIProvider {
    name = "Ollama";

    async generateResponse(
        messages: ChatMessage[],
        systemInstruction?: string
    ): Promise<AIProviderResponse> {
        const ollama = new Ollama({ host: AI_CONFIG.OLLAMA.BASE_URL });

        const formattedMessages = [];

        if (systemInstruction) {
            formattedMessages.push({ role: "system", content: systemInstruction });
        }

        messages.forEach(m => {
            formattedMessages.push({
                role: m.role === "model" ? "assistant" : m.role,
                content: m.content
            });
        });

        try {
            const response = await ollama.chat({
                model: AI_CONFIG.OLLAMA.MODEL_NAME,
                messages: formattedMessages,
            });

            return {
                text: response.message.content,
                provider: "Ollama",
                modelUsed: AI_CONFIG.OLLAMA.MODEL_NAME,
            };
        } catch (error: any) {
            // Fallback to checking what models are available if the specific one fails?
            // For now just throw
            throw error;
        }
    }
}

