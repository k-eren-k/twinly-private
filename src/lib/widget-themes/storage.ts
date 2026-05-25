"use client";

/**
 * AI Theme Analysis System - Storage Module
 * Tema analizlerini localStorage'da cache'ler.
 */

import type { CachedTheme, WidgetThemeConfig } from "./types";

const CACHE_VERSION = "1.7.0" + (process.env.NODE_ENV === "development" ? "-dev" : "");
const CACHE_KEY_PREFIX = "widget_theme_";

/**
 * Tema config'ini cache'e kaydeder
 */
export function cacheThemeConfig(themeName: string, config: WidgetThemeConfig): void {
    if (typeof window === "undefined") return;

    const cacheData: CachedTheme = {
        themeName,
        config,
        createdAt: Date.now(),
        version: CACHE_VERSION,
    };

    try {
        localStorage.setItem(
            `${CACHE_KEY_PREFIX}${themeName.toLowerCase()}`,
            JSON.stringify(cacheData)
        );
    } catch (error) {
        console.warn("Failed to cache theme config:", error);
    }
}

/**
 * Cache'den tema config'ini okur
 */
export function getCachedThemeConfig(themeName: string): WidgetThemeConfig | null {
    if (typeof window === "undefined") return null;

    try {
        const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${themeName.toLowerCase()}`);
        if (!cached) return null;

        const data: CachedTheme = JSON.parse(cached);

        // Version kontrolü
        if (data.version !== CACHE_VERSION) {
            clearThemeCache(themeName);
            return null;
        }

        // TTL Check (24 hours)
        const ONE_DAY_MS = 24 * 60 * 60 * 1000;
        if (Date.now() - data.createdAt > ONE_DAY_MS) {
            clearThemeCache(themeName);
            return null;
        }

        return data.config;
    } catch (error) {
        console.warn("Failed to read cached theme config:", error);
        return null;
    }
}

/**
 * Belirli bir temanın cache'ini temizler
 */
export function clearThemeCache(themeName: string): void {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem(`${CACHE_KEY_PREFIX}${themeName.toLowerCase()}`);
    } catch (error) {
        console.warn("Failed to clear theme cache:", error);
    }
}

/**
 * Tüm tema cache'lerini temizler
 */
export function clearAllThemeCaches(): void {
    if (typeof window === "undefined") return;

    try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith(CACHE_KEY_PREFIX)) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
        console.warn("Failed to clear all theme caches:", error);
    }
}

/**
 * Cache'deki tema sayısını döndürür
 */
export function getCachedThemeCount(): number {
    if (typeof window === "undefined") return 0;

    let count = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith(CACHE_KEY_PREFIX)) {
                count++;
            }
        }
    } catch (error) {
        console.warn("Failed to count cached themes:", error);
    }
    return count;
}

