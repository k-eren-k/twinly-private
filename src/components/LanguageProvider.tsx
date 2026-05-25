"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

// Import translations
import en from "@/locales/en.json";
import tr from "@/locales/tr.json";
import fr from "@/locales/fr.json";
import ar from "@/locales/ar.json";
import es from "@/locales/es.json";
import hi from "@/locales/hi.json";

import zh from "@/locales/zh.json";
export type Language = "en" | "tr" | "fr" | "zh" | "ar" | "es" | "hi";

const translations: Record<Language, any> = { en, tr, fr, zh, ar, es, hi };

interface LanguageContextType {
    language: Language;
    enabledLanguages: Language[];
    setLanguage: (lang: Language) => void;
    t: (key: string, data?: Record<string, any>) => any;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Map country codes to languages
const countryToLanguage: Record<string, Language> = {
    TR: "tr",
    US: "en",
    GB: "en",
    AU: "en",
    CA: "en",
    FR: "fr",
    BE: "fr",
    CH: "fr",
    CN: "zh",
    TW: "zh",
    HK: "zh",
    SG: "en",
    ES: "es",
    SA: "ar",
    AE: "ar",
    IN: "hi",
};

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>("en");
    const [enabledLanguages, setEnabledLanguages] = useState<Language[]>(["en", "tr"]);

    useEffect(() => {
        // Print the custom developer console welcome & security warning
        if (typeof window !== "undefined") {
            const savedLang = localStorage.getItem("twinly-language");
            const browserLang = navigator.language.split("-")[0];
            const currentLang = savedLang || browserLang;
            const isTr = currentLang === "tr";
            
            console.log(
                "%cTWINLY", 
                "color: #8b5cf6; font-size: 50px; font-weight: 900; font-family: system-ui, sans-serif; text-shadow: 0 0 15px rgba(139,92,246,0.3); padding: 5px 0;"
            );
            console.log(
                `%c${isTr ? "✨ Dijital İkizinizin Dünyasına Hoş Geldiniz!" : "✨ Welcome to the World of your Digital Twin!"}`, 
                "color: #8b5cf6; font-size: 16px; font-weight: bold; font-family: sans-serif;"
            );
            console.log(
                `%c${isTr ? "🛡️ GÜVENLİK UYARISI: Burası geliştiriciler için tasarlanmış bir tarayıcı özelliğidir. Birisi size buraya bir kod yapıştırmanızı söylerse, bu bir hesap çalma saldırısı (Self-XSS) olabilir!" : "🛡️ SECURITY WARNING: This is a browser feature intended for developers. If someone told you to copy-paste something here, it could be a Self-XSS attack designed to steal your account!"}`, 
                "color: #ef4444; font-size: 13px; font-weight: bold; font-family: sans-serif; padding-top: 5px;"
            );
        }

        // Check localStorage first
        const savedLang = localStorage.getItem("twinly-language") as Language | null;
        if (savedLang && translations[savedLang]) {
            setLanguageState(savedLang);
            return;
        }

        // Auto-detect from browser or geolocation
        const detectLanguage = async () => {
            try {
                // 1. Try ipapi.co
                const res = await fetch("https://ipapi.co/json/", { cache: "no-store" });
                if (res.ok) {
                    const data = await res.json();
                    const countryCode = data.country_code; // e.g., "TR", "CN"
                    if (countryCode && countryToLanguage[countryCode]) {
                        const detectedLang = countryToLanguage[countryCode];
                        setLanguageState(detectedLang);
                        localStorage.setItem("twinly-language", detectedLang);
                        return;
                    }
                }
            } catch (error) {
                console.warn("ipapi.co failed, trying fallback:", error);
            }

            try {
                // 2. Fallback: ipwho.is
                const res = await fetch("https://ipwho.is/", { cache: "no-store" });
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        const countryCode = data.country_code;
                        if (countryCode && countryToLanguage[countryCode]) {
                            const detectedLang = countryToLanguage[countryCode];
                            setLanguageState(detectedLang);
                            localStorage.setItem("twinly-language", detectedLang);
                            return;
                        }
                    }
                }
            } catch (error) {
                console.warn("ipwho.is failed:", error);
            }

            // 3. Fallback to browser language
            try {
                const browserLang = navigator.language.split("-")[0] as Language;
                if (translations[browserLang]) {
                    setLanguageState(browserLang);
                    localStorage.setItem("twinly-language", browserLang);
                }
            } catch (e) {
                console.warn("Browser language detection failed", e);
            }
        };

        detectLanguage();
    }, []);

    useEffect(() => {
        const fetchEnabledLangs = async () => {
            try {
                const response = await fetch("/api/admin/settings/languages");
                if (response.ok) {
                    const data = await response.json();
                    const enabledLanguagesRaw = data?.enabledLanguages;
                    if (enabledLanguagesRaw) {
                        const langs = Array.isArray(enabledLanguagesRaw)
                            ? enabledLanguagesRaw
                            : typeof enabledLanguagesRaw === "string"
                                ? JSON.parse(enabledLanguagesRaw)
                                : ["en", "tr"];
                        if (Array.isArray(langs)) {
                            setEnabledLanguages(langs.filter((lang) => translations[lang as Language]).map((lang) => lang as Language));
                        }
                    }
                } else {
                    console.warn("Failed to load enabled languages", response.status, response.statusText);
                }
            } catch (error) {
                console.error("Failed to fetch enabled languages:", error);
            }
        };
        fetchEnabledLangs();
    }, []);

    const setLanguage = (lang: Language) => {
        if (!enabledLanguages.includes(lang) && lang !== "en") return;
        setLanguageState(lang);
        localStorage.setItem("twinly-language", lang);
    };

    // Translation function with dot notation support and interpolation
    const t = (key: string, data?: Record<string, any>): any => {
        const keys = key.split(".");
        let value: any = translations[language];
        for (const k of keys) {
            value = value?.[k];
        }

        if (value === undefined) return key;
        if (typeof value !== "string" || !data) return value;

        // Simple interpolation for {{variable}}
        return value.replace(/\{\{(.*?)\}\}/g, (_, placeholder) => {
            const val = data[placeholder.trim()];
            return val !== undefined ? val : `{{${placeholder}}}`;
        });
    };

    return (
        <LanguageContext.Provider value={{ language, enabledLanguages, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}

