
// ================================
// AI CONFIG — Tüm provider ayarları
// ================================

export const AI_CONFIG = {
    DEFAULT_PROVIDER: (
        process.env.AI_DEFAULT_PROVIDER || "GEMINI"
    ).toUpperCase() as "GEMINI" | "OPENAI" | "OLLAMA",

    get GEMINI() {
        // Anahtarlar yalnızca ortam değişkeninden okunur.
        const envKeys = (
            process.env.GOOGLE_API_KEYS ||
            process.env.GOOGLE_API_KEY ||
            process.env.GEMINI_API_KEY ||
            ""
        ).split(",").map(k => k.trim()).filter(Boolean);
        
        
        return {
            API_KEYS: envKeys,
            MODEL_NAME: process.env.GOOGLE_MODEL_NAME || "gemini-3.5-flash-lite",
        };
    },

    get OPENAI() {
        const key = process.env.OPENAI_API_KEY || process.env.OPENAI_KEYS || "";
        return {
            API_KEY: key.split(",")[0]?.trim() || undefined,
            MODEL_NAME: process.env.OPENAI_MODEL_NAME || "gpt-4o-mini",
        };
    },

    get OLLAMA() {
        return {
            BASE_URL:
                process.env.NEXT_PUBLIC_OLLAMA_URL ||
                process.env.OLLAMA_URL ||
                "https://twinly.me",
            MODEL_NAME: process.env.OLLAMA_MODEL_NAME || "deepseek-r1:14b",
        };
    },

    get DEFAULT() {
        return this[this.DEFAULT_PROVIDER];
    },
};

export function validateAIConfig() {
    const { GEMINI, OPENAI, OLLAMA } = AI_CONFIG;

    const hasGemini  = GEMINI.API_KEYS.length > 0;
    const hasOpenAI  = !!OPENAI.API_KEY;
    const hasOllama  = !!OLLAMA.BASE_URL;

    if (!hasGemini && !hasOpenAI && !hasOllama) {
        console.warn(
            "[AI_CONFIG] Hiçbir provider yapılandırılmamış! " +
            "GOOGLE_API_KEYS, OPENAI_API_KEY veya OLLAMA_URL ayarlayın."
        );
    }

    console.log(
        "[AI_CONFIG] Aktif providerlar:",
        [
            hasGemini  && `Gemini`,
            hasOpenAI  && "OpenAI",
            hasOllama  && "Ollama",
        ]
            .filter(Boolean)
            .join(", ") || "YOK"
    );
}
