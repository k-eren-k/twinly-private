"use client";

/**
 * AI Theme Analysis System - Type Definitions
 * Widget'ların temalara uyumlu görünmesi için gerekli tipleri tanımlar.
 */

// Tema DNA'sı - Bir temanın görsel karakteristikleri
export interface ThemeDNA {
    // Renk Paleti
    colors: {
        primary: string;        // Ana vurgu rengi (#FFD700, #ff6b00)
        secondary: string;      // İkincil renk
        background: string;     // Arka plan rengi
        surface: string;        // Kart/yüzey rengi
        text: string;           // Ana metin rengi
        textMuted: string;      // İkincil metin rengi
        border: string;         // Border rengi
        accent: string;         // Özel vurgu rengi
    };

    // Tipografi
    typography: {
        fontFamily: string;       // 'Space Grotesk', 'Bebas Neue'
        fontFamilyMono: string;   // Monospace font
        fontWeight: {
            normal: number;
            medium: number;
            bold: number;
        };
        letterSpacing: string;    // 'tight' | 'normal' | 'wide' | 'widest'
    };

    // Border & Radius
    borders: {
        radius: {
            none: string;     // '0px'
            sm: string;       // '0.5rem'
            md: string;       // '1rem'
            lg: string;       // '1.5rem'
            xl: string;       // '2rem'
            full: string;     // '9999px'
        };
        width: string;        // '1px', '2px', '4px'
        style: 'solid' | 'dashed' | 'none';
    };

    // Gölgeler
    shadows: {
        type: 'brutalist' | 'soft' | 'glow' | 'none';
        values: {
            sm: string;
            md: string;
            lg: string;
            xl: string;
        };
    };

    // Arka plan efektleri
    effects: {
        blur: boolean;          // backdrop-blur kullanımı
        gradient: boolean;      // gradient kullanımı
        glassmorphism: boolean; // glass effect
        scanlines: boolean;     // retro scanline efekti
    };

    // Stil kategorisi
    style: 'brutalist' | 'minimal' | 'glass' | 'industrial' | 'soft' | 'luxury';
}

// Widget için hesaplanmış tema stilleri
export interface WidgetThemeConfig {
    // Container stilleri
    container: {
        background: string;
        borderRadius: string;
        borderWidth: string;
        borderColor: string;
        boxShadow: string;
        backdropBlur: string;
    };

    // Başlık stilleri
    header: {
        iconBackground: string;
        iconColor: string;
        titleColor: string;
        subtitleColor: string;
    };

    // Buton stilleri
    button: {
        primary: {
            background: string;
            color: string;
            borderRadius: string;
            hoverBackground: string;
        };
        secondary: {
            background: string;
            color: string;
            borderRadius: string;
        };
    };

    // Input stilleri
    input: {
        background: string;
        borderRadius: string;
        borderColor: string;
        focusBorderColor: string;
        textColor: string;
        placeholderColor: string;
    };

    // Kart stilleri (products, etc.)
    card: {
        background: string;
        borderRadius: string;
        borderColor: string;
        hoverShadow: string;
    };

    // Badge/Tag stilleri
    badge: {
        background: string;
        color: string;
        borderRadius: string;
    };

    // Genel text stilleri
    text: {
        primary: string;
        secondary: string;
        accent: string;
        fontFamily: string;
        fontFamilyMono: string;
    };
}

// Tema preset tanımları
export interface ThemePreset {
    name: string;
    dna: ThemeDNA;
}

// Cache'lenen tema verisi
export interface CachedTheme {
    themeName: string;
    config: WidgetThemeConfig;
    createdAt: number;
    version: string;
}

