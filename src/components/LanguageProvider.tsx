"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";

// ─── Translations ─────────────────────────────────────────────────────────────
import en from "@/locales/en.json";
import tr from "@/locales/tr.json";
import fr from "@/locales/fr.json";
import ar from "@/locales/ar.json";
import es from "@/locales/es.json";
import hi from "@/locales/hi.json";
import zh from "@/locales/zh.json";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Language = "en" | "tr" | "fr" | "zh" | "ar" | "es" | "hi";

export type Direction = "ltr" | "rtl";

interface LanguageState {
  language: Language;
  enabledLanguages: Language[];
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
}

type LanguageAction =
  | { type: "SET_LANGUAGE"; payload: Language }
  | { type: "SET_ENABLED_LANGUAGES"; payload: Language[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_HYDRATED" }
  | { type: "SET_ERROR"; payload: string | null };

export interface LanguageContextType {
  language: Language;
  direction: Direction;
  enabledLanguages: Language[];
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
  setLanguage: (lang: Language) => void;
  t: (key: string, data?: Record<string, string | number>) => string;
  /** Metin yerine nesne/dizi olan çeviri dalları için. */
  tObj: (key: string) => any;
  tc: (key: string, count: number, data?: Record<string, string | number>) => string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "twinly-language";
const DEFAULT_LANGUAGE: Language = "en";
const FETCH_TIMEOUT_MS = 5_000;
const MAX_RETRIES = 2;

const translations: Record<Language, Record<string, unknown>> = {
  en: en as Record<string, unknown>,
  tr: tr as Record<string, unknown>,
  fr: fr as Record<string, unknown>,
  ar: ar as Record<string, unknown>,
  es: es as Record<string, unknown>,
  hi: hi as Record<string, unknown>,
  zh: zh as Record<string, unknown>,
};

/** Ülke kodu → dil eşlemesi */
const COUNTRY_TO_LANGUAGE: Readonly<Record<string, Language>> = {
  TR: "tr",
  US: "en",
  GB: "en",
  AU: "en",
  CA: "en",
  NZ: "en",
  IE: "en",
  FR: "fr",
  BE: "fr",
  MC: "fr",
  LU: "fr",
  CN: "zh",
  TW: "zh",
  HK: "zh",
  MO: "zh",
  SG: "en",
  ES: "es",
  MX: "es",
  AR: "es",
  CO: "es",
  CL: "es",
  PE: "es",
  VE: "es",
  SA: "ar",
  AE: "ar",
  EG: "ar",
  IQ: "ar",
  JO: "ar",
  KW: "ar",
  LB: "ar",
  LY: "ar",
  MA: "ar",
  OM: "ar",
  QA: "ar",
  SD: "ar",
  SY: "ar",
  TN: "ar",
  YE: "ar",
  IN: "hi",
  NP: "hi",
} as const;

/** RTL yazım yönü gerektiren diller */
const RTL_LANGUAGES: ReadonlySet<Language> = new Set(["ar"]);

/** IP geolocation servisleri (öncelik sırasıyla) */
const GEO_SERVICES = [
  "https://ipapi.co/json/",
  "https://ipwho.is/",
] as const;

// ─── Reducer ──────────────────────────────────────────────────────────────────

function languageReducer(state: LanguageState, action: LanguageAction): LanguageState {
  switch (action.type) {
    case "SET_LANGUAGE":
      return { ...state, language: action.payload, error: null };
    case "SET_ENABLED_LANGUAGES":
      return { ...state, enabledLanguages: action.payload };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_HYDRATED":
      return { ...state, isHydrated: true };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

const initialState: LanguageState = {
  language: DEFAULT_LANGUAGE,
  enabledLanguages: [DEFAULT_LANGUAGE, "tr"],
  isLoading: true,
  isHydrated: false,
  error: null,
};

// ─── Context ──────────────────────────────────────────────────────────────────

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Belirli bir timeout süresiyle fetch yapar.
 * Dışarıdan verilen signal ile de iptal edilebilir.
 */
async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const combinedSignal =
    signal ? AbortSignal.any([controller.signal, signal]) : controller.signal;

  try {
    return await fetch(url, { cache: "no-store", signal: combinedSignal });
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Tüm GEO servislerini sırayla dener; ilk geçerli ülke kodunu döner.
 * Tüm servisler başarısız olursa null döner.
 */
async function detectCountryCode(signal: AbortSignal): Promise<string | null> {
  for (const url of GEO_SERVICES) {
    try {
      const res = await fetchWithTimeout(url, FETCH_TIMEOUT_MS, signal);
      if (!res.ok) continue;

      const data: Record<string, unknown> = await res.json();

      // ipwho.is başarısız durumda { success: false } döner
      if ("success" in data && !data.success) continue;

      const code = data.country_code;
      if (typeof code === "string" && code.length === 2) {
        return code.toUpperCase();
      }
    } catch {
      // Sonraki servisi dene
    }
  }
  return null;
}

/**
 * Tarayıcı dil ayarından geçerli bir Language döner.
 * SSR ortamında null döner.
 */
function getBrowserLanguage(): Language | null {
  if (typeof navigator === "undefined") return null;
  const code = navigator.language.split("-")[0];
  return code in translations ? (code as Language) : null;
}

/**
 * localStorage'a güvenli erişim.
 * SSR veya izin hatalarında null / hiçbir şey yapmaz.
 */
const storage = {
  get(key: string): string | null {
    try {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
      }
    } catch {
      // Sessizce yok say (private browsing kotası vb.)
    }
  },
};

/**
 * Geliştirici konsoluna Twinly karşılama & güvenlik uyarısı basar.
 */
function printDevConsoleMessage(isTr: boolean): void {
  if (typeof console === "undefined") return;

  console.log(
    "%cTWINLY",
    [
      "color: #8b5cf6",
      "font-size: 50px",
      "font-weight: 900",
      "font-family: system-ui, sans-serif",
      "text-shadow: 0 0 15px rgba(139,92,246,0.3)",
      "padding: 5px 0",
    ].join("; "),
  );

  console.log(
    `%c${
      isTr
        ? "✨ Dijital İkizinizin Dünyasına Hoş Geldiniz!"
        : "✨ Welcome to the World of your Digital Twin!"
    }`,
    "color: #8b5cf6; font-size: 16px; font-weight: bold; font-family: sans-serif;",
  );

  console.log(
    `%c${
      isTr
        ? "🛡️ GÜVENLİK UYARISI: Bu konsol yalnızca geliştiriciler içindir. Buraya yapıştırılan bilinmeyen kodlar hesabınızı ele geçirebilir. Hiç kimsenin sizi buraya kod yapıştırmaya yönlendirmesine izin vermeyin — bu bir Self-XSS saldırısıdır."
        : "🛡️ SECURITY WARNING: This console is for developers only. Pasting unknown code here can allow attackers to take over your account. Never paste code here because someone told you to — it may be a Self-XSS attack."
    }`,
    "color: #ef4444; font-size: 13px; font-weight: bold; font-family: sans-serif; padding-top: 5px;",
  );
}

/**
 * Retry mekanizmasıyla etkin dil listesini API'dan çeker.
 */
async function fetchEnabledLanguages(retries = MAX_RETRIES): Promise<Language[]> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch("/api/admin/settings/languages", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

      const data: { enabledLanguages?: unknown } = await res.json();
      const raw = data?.enabledLanguages;

      const parsed: unknown = Array.isArray(raw)
        ? raw
        : typeof raw === "string"
          ? JSON.parse(raw)
          : null;

      if (Array.isArray(parsed)) {
        const valid = (parsed as unknown[]).filter(
          (l): l is Language => typeof l === "string" && l in translations,
        );
        if (valid.length > 0) return valid;
      }
    } catch (err) {
      if (attempt === retries) {
        console.warn("[LanguageProvider] Etkin diller alınamadı:", err);
      }
    }
  }

  return [DEFAULT_LANGUAGE, "tr"];
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(languageReducer, initialState);
  const consoleLoggedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // ── Dil algılama ────────────────────────────────────────────────────────
  useEffect(() => {
    abortRef.current = new AbortController();
    const { signal } = abortRef.current;

    // Konsol mesajını yalnızca bir kez bas
    if (!consoleLoggedRef.current) {
      consoleLoggedRef.current = true;
      const savedLang = storage.get(STORAGE_KEY);
      const browserLang = getBrowserLanguage();
      printDevConsoleMessage((savedLang ?? browserLang) === "tr");
    }

    async function run() {
      // 1. localStorage'da kayıtlı dil
      const saved = storage.get(STORAGE_KEY) as Language | null;
      if (saved && saved in translations) {
        dispatch({ type: "SET_LANGUAGE", payload: saved });
        dispatch({ type: "SET_HYDRATED" });
        dispatch({ type: "SET_LOADING", payload: false });
        return;
      }

      // 2. IP tabanlı ülke tespiti
      try {
        const countryCode = await detectCountryCode(signal);
        if (countryCode && COUNTRY_TO_LANGUAGE[countryCode]) {
          const lang = COUNTRY_TO_LANGUAGE[countryCode];
          dispatch({ type: "SET_LANGUAGE", payload: lang });
          storage.set(STORAGE_KEY, lang);
          dispatch({ type: "SET_HYDRATED" });
          dispatch({ type: "SET_LOADING", payload: false });
          return;
        }
      } catch {
        // AbortError veya ağ hatası — devam et
      }

      // 3. Tarayıcı dili
      const browserLang = getBrowserLanguage();
      if (browserLang) {
        dispatch({ type: "SET_LANGUAGE", payload: browserLang });
        storage.set(STORAGE_KEY, browserLang);
      }

      dispatch({ type: "SET_HYDRATED" });
      dispatch({ type: "SET_LOADING", payload: false });
    }

    run();

    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // ── Etkin dilleri API'dan çek ────────────────────────────────────────────
  useEffect(() => {
    fetchEnabledLanguages()
      .then((langs) =>
        dispatch({ type: "SET_ENABLED_LANGUAGES", payload: langs }),
      )
      .catch(() =>
        dispatch({ type: "SET_ERROR", payload: "Dil ayarları yüklenemedi." }),
      );
  }, []);

  // ── <html> lang & dir özelliklerini güncelle ─────────────────────────────
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = state.language;
    document.documentElement.dir = RTL_LANGUAGES.has(state.language) ? "rtl" : "ltr";
  }, [state.language]);

  // ── Dil değiştirici ──────────────────────────────────────────────────────
  const setLanguage = useCallback(
    (lang: Language) => {
      if (lang !== DEFAULT_LANGUAGE && !state.enabledLanguages.includes(lang)) return;
      dispatch({ type: "SET_LANGUAGE", payload: lang });
      storage.set(STORAGE_KEY, lang);
    },
    [state.enabledLanguages],
  );

  // ── Yazım yönü ───────────────────────────────────────────────────────────
  const direction = useMemo<Direction>(
    () => (RTL_LANGUAGES.has(state.language) ? "rtl" : "ltr"),
    [state.language],
  );

  // ── Çeviri fonksiyonu ────────────────────────────────────────────────────
  /**
   * Nokta notasyonu ile iç içe çeviri anahtarlarını destekler.
   * Anahtar bulunamazsa önce DEFAULT_LANGUAGE'a, sonra anahtarın kendisine fallback yapar.
   *
   * @example
   *   t("common.save")              // → "Kaydet"
   *   t("greeting", { name: "Ali" }) // → "Merhaba, Ali!"
   */
  const lookup = useCallback(
    (key: string): unknown => {
      function resolve(lang: Language): unknown {
        let node: unknown = translations[lang];
        for (const part of key.split(".")) {
          if (node == null || typeof node !== "object") return undefined;
          node = (node as Record<string, unknown>)[part];
        }
        return node;
      }
      return resolve(state.language) ?? resolve(DEFAULT_LANGUAGE);
    },
    [state.language],
  );

  const t = useCallback(
    (key: string, data?: Record<string, string | number>): string => {
      const node = lookup(key);
      // Nesne döndürülmez: React bir nesneyi ekrana basmaya çalışırsa sayfa çöker.
      if (typeof node !== "string") return key;
      if (!data) return node;
      return node.replace(/\{\{(\s*[\w.]+\s*)\}\}/g, (_, placeholder: string) => {
        const val = data[placeholder.trim()];
        return val !== undefined ? String(val) : `{{${placeholder}}}`;
      });
    },
    [lookup],
  );

  const tObj = useCallback(
    (key: string): any => {
      const node = lookup(key);
      return typeof node === "object" && node !== null ? node : undefined;
    },
    [lookup],
  );

  /**
   * Çoğullama destekli çeviri.
   * Çeviri dosyasında `key.one` / `key.other` formatında tanımlanmış olmalıdır.
   *
   * @example
   *   tc("inbox.message", 1) // → "1 mesaj"
   *   tc("inbox.message", 5) // → "5 mesaj"
   */
  const tc = useCallback(
    (key: string, count: number, data?: Record<string, string | number>): string => {
      return t(count === 1 ? `${key}.one` : `${key}.other`, { count, ...data });
    },
    [t],
  );

  // ── Context value (memoize edilmiş) ──────────────────────────────────────
  const value = useMemo<LanguageContextType>(
    () => ({
      language: state.language,
      direction,
      enabledLanguages: state.enabledLanguages,
      isLoading: state.isLoading,
      isHydrated: state.isHydrated,
      error: state.error,
      setLanguage,
      t,
      tObj,
      tc,
    }),
    [
      state.language,
      state.enabledLanguages,
      state.isLoading,
      state.isHydrated,
      state.error,
      direction,
      setLanguage,
      t,
      tObj,
      tc,
    ],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

/**
 * Tam dil context'ine erişim sağlar.
 * Provider dışında kullanıldığında açıklayıcı hata fırlatır.
 *
 * @example
 *   const { t, language, setLanguage, isLoading } = useLanguage();
 */
export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error(
      "[useLanguage] Bu hook bir <LanguageProvider> içinde kullanılmalıdır.",
    );
  }
  return ctx;
}

/**
 * Yalnızca `t` fonksiyonuna ihtiyaç duyan bileşenler için sade hook.
 * Diğer context değerleri değiştiğinde bu hook'u kullanan bileşen yeniden render olmaz.
 *
 * @example
 *   const t = useTranslation();
 *   return <h1>{t("page.title")}</h1>;
 */
export function useTranslation(): LanguageContextType["t"] {
  return useLanguage().t;
}

/**
 * Mevcut yazım yönünü döner.
 *
 * @example
 *   const dir = useDirection(); // "ltr" | "rtl"
 */
export function useDirection(): Direction {
  return useLanguage().direction;
}