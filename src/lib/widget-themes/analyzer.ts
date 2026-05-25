"use client";

/**
 * AI Theme Analysis System - Main Analyzer
 * Tüm temaların DNA'sını içerir ve widget'lar için stil hesaplar.
 * 
 * Bu sistem tema sayfasından stil analizi yapmak yerine,
 * her tema için önceden tanımlanmış "DNA presetleri" kullanır.
 */

import type { ThemeDNA, WidgetThemeConfig, ThemePreset } from "./types";

// ============================================
// THEME DNA PRESETS
// Her tema için önceden tanımlanmış DNA
// ============================================

const THEME_DNA_PRESETS: Record<string, ThemeDNA> = {
    // VANGUARD ARCHIVE - Brutalist, Industrial
    vanguardarchive: {
        colors: {
            primary: "#FFD700",
            secondary: "#000000",
            background: "#050505",
            surface: "#111111",
            text: "#e0e0e0",
            textMuted: "#888888",
            border: "#ffffff",
            accent: "#FFD700",
        },
        typography: {
            fontFamily: "'Space Grotesk', sans-serif",
            fontFamilyMono: "'Space Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "0px" },
            width: "2px",
            style: "solid",
        },
        shadows: {
            type: "brutalist",
            values: {
                sm: "2px 2px 0px 0px currentColor",
                md: "4px 4px 0px 0px currentColor",
                lg: "6px 6px 0px 0px currentColor",
                xl: "8px 8px 0px 0px currentColor",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: true },
        style: "brutalist",
    },

    // TITAN FORGE - Industrial, Cyberpunk
    titanforge: {
        colors: {
            primary: "#ff6b00",
            secondary: "#1a1a1a",
            background: "#0a0a0a",
            surface: "#1a1a1a",
            text: "#ffffff",
            textMuted: "#888888",
            border: "#2a2a2a",
            accent: "#ff6b00",
        },
        typography: {
            fontFamily: "'Bebas Neue', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "widest",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "0px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px rgba(255, 107, 0, 0.2)",
                md: "0 0 20px rgba(255, 107, 0, 0.3)",
                lg: "0 0 30px rgba(255, 107, 0, 0.3)",
                xl: "0 0 40px rgba(255, 107, 0, 0.4)",
            },
        },
        effects: { blur: false, gradient: true, glassmorphism: false, scanlines: true },
        style: "industrial",
    },

    // MINIMAL GLASS - Soft, Glassmorphism
    minimalglass: {
        colors: {
            primary: "#6366f1",
            secondary: "#818cf8",
            background: "#ffffff",
            surface: "rgba(255, 255, 255, 0.8)",
            text: "#1a1a1a",
            textMuted: "#666666",
            border: "rgba(99, 102, 241, 0.2)",
            accent: "#6366f1",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "0.75rem", md: "1.25rem", lg: "1.75rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                md: "0 10px 15px -3px rgba(0, 0, 0, 0.07)",
                lg: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                xl: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // NEO BRUTAL - High Contrast
    neobrutal: {
        colors: {
            primary: "#facc15",
            secondary: "#ef4444",
            background: "#facc15",
            surface: "#ffffff",
            text: "#000000",
            textMuted: "#333333",
            border: "#000000",
            accent: "#ef4444",
        },
        typography: {
            fontFamily: "'Space Grotesk', sans-serif",
            fontFamilyMono: "'Space Mono', monospace",
            fontWeight: { normal: 400, medium: 600, bold: 800 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "4px", lg: "8px", xl: "12px", full: "9999px" },
            width: "3px",
            style: "solid",
        },
        shadows: {
            type: "brutalist",
            values: {
                sm: "3px 3px 0px 0px #000000",
                md: "5px 5px 0px 0px #000000",
                lg: "7px 7px 0px 0px #000000",
                xl: "10px 10px 0px 0px #000000",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "brutalist",
    },

    // CYBER GLITCH - Futuristic Neon
    cyberglitch: {
        colors: {
            primary: "#00ff9f",
            secondary: "#ff00ff",
            background: "#0a0a0a",
            surface: "#111111",
            text: "#00ff9f",
            textMuted: "#008855",
            border: "#00ff9f",
            accent: "#00ffff",
        },
        typography: {
            fontFamily: "'Orbitron', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px rgba(0, 255, 159, 0.3)",
                md: "0 0 20px rgba(0, 255, 159, 0.4)",
                lg: "0 0 30px rgba(0, 255, 159, 0.5), 0 0 60px rgba(0, 255, 159, 0.2)",
                xl: "0 0 40px rgba(0, 255, 159, 0.6), 0 0 80px rgba(0, 255, 159, 0.3)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: true },
        style: "industrial",
    },

    // LUMINA VOID - Deep Space
    luminavoid: {
        colors: {
            primary: "#8b5cf6",
            secondary: "#4f46e5",
            background: "#030014",
            surface: "rgba(79, 70, 229, 0.1)",
            text: "#e0e7ff",
            textMuted: "#818cf8",
            border: "rgba(139, 92, 246, 0.3)",
            accent: "#06b6d4",
        },
        typography: {
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 15px rgba(139, 92, 246, 0.2)",
                md: "0 0 30px rgba(139, 92, 246, 0.3)",
                lg: "0 0 50px rgba(139, 92, 246, 0.4)",
                xl: "0 0 80px rgba(139, 92, 246, 0.5)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // AURA MESH - Bento Grid Style
    auramesh: {
        colors: {
            primary: "#3b82f6",
            secondary: "#8b5cf6",
            background: "#0a0a0a",
            surface: "rgba(59, 130, 246, 0.08)",
            text: "#ffffff",
            textMuted: "#94a3b8",
            border: "rgba(59, 130, 246, 0.2)",
            accent: "#06b6d4",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 20px rgba(59, 130, 246, 0.1)",
                md: "0 8px 30px rgba(59, 130, 246, 0.15)",
                lg: "0 12px 40px rgba(59, 130, 246, 0.2)",
                xl: "0 20px 60px rgba(59, 130, 246, 0.25)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // SWISS CLEAN - Minimalist Typography
    swissclean: {
        colors: {
            primary: "#dc2626",
            secondary: "#000000",
            background: "#ffffff",
            surface: "#f5f5f5",
            text: "#000000",
            textMuted: "#666666",
            border: "#e5e5e5",
            accent: "#dc2626",
        },
        typography: {
            fontFamily: "'Helvetica Neue', 'Arial', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "2px", md: "4px", lg: "6px", xl: "8px", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "none",
            values: { sm: "none", md: "none", lg: "none", xl: "none" },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "minimal",
    },

    // NOIR LUX - Luxury Monochrome
    noirlux: {
        colors: {
            primary: "#ffffff",
            secondary: "#666666",
            background: "#000000",
            surface: "#0a0a0a",
            text: "#ffffff",
            textMuted: "#888888",
            border: "#333333",
            accent: "#ffffff",
        },
        typography: {
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 12px rgba(255, 255, 255, 0.05)",
                md: "0 8px 24px rgba(255, 255, 255, 0.08)",
                lg: "0 16px 48px rgba(255, 255, 255, 0.1)",
                xl: "0 24px 64px rgba(255, 255, 255, 0.12)",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "luxury",
    },

    // MIDNIGHT VELVET - Royal Dark
    midnightvelvet: {
        colors: {
            primary: "#daa520",
            secondary: "#b38728",
            background: "#050206",
            surface: "#0d0812",
            text: "#f5f5dc",
            textMuted: "#b8a88a",
            border: "#2a1f30",
            accent: "#daa520",
        },
        typography: {
            fontFamily: "'Cormorant Garamond', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 20px rgba(218, 165, 32, 0.1)",
                md: "0 0 40px rgba(218, 165, 32, 0.15)",
                lg: "0 0 60px rgba(218, 165, 32, 0.2)",
                xl: "0 0 80px rgba(218, 165, 32, 0.25)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: false },
        style: "luxury",
    },

    // HOLO GLASS - 3D Glass Effect
    hologlass: {
        colors: {
            primary: "#e879f9",
            secondary: "#a5f3fc",
            background: "linear-gradient(135deg, #e879f9 0%, #a5f3fc 100%)",
            surface: "rgba(255, 255, 255, 0.2)",
            text: "#ffffff",
            textMuted: "#e0e0e0",
            border: "rgba(255, 255, 255, 0.3)",
            accent: "#a5f3fc",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 30px rgba(232, 121, 249, 0.2)",
                md: "0 8px 40px rgba(232, 121, 249, 0.25)",
                lg: "0 12px 50px rgba(232, 121, 249, 0.3)",
                xl: "0 20px 60px rgba(232, 121, 249, 0.35)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // ZENITH PRO - Premium Multi-widget
    zenithpro: {
        colors: {
            primary: "#8b5cf6",
            secondary: "#d946ef",
            background: "#0a0a0a",
            surface: "#151515",
            text: "#ffffff",
            textMuted: "#a1a1aa",
            border: "rgba(139, 92, 246, 0.3)",
            accent: "#d946ef",
        },
        typography: {
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0.75rem", md: "1.25rem", lg: "1.75rem", xl: "2.25rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 20px rgba(139, 92, 246, 0.15)",
                md: "0 0 40px rgba(139, 92, 246, 0.2)",
                lg: "0 0 60px rgba(139, 92, 246, 0.25)",
                xl: "0 0 80px rgba(139, 92, 246, 0.3)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // RETRO HORIZON - 80s Synthwave
    retrohorizon: {
        colors: {
            primary: "#ff00ff",
            secondary: "#00ffff",
            background: "#120024",
            surface: "#1a0030",
            text: "#ffffff",
            textMuted: "#cc99ff",
            border: "#ff00ff",
            accent: "#ffff00",
        },
        typography: {
            fontFamily: "'Audiowide', cursive",
            fontFamilyMono: "'VT323', monospace",
            fontWeight: { normal: 400, medium: 400, bold: 400 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px", full: "9999px" },
            width: "2px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px #ff00ff, 0 0 20px #00ffff",
                md: "0 0 20px #ff00ff, 0 0 40px #00ffff",
                lg: "0 0 30px #ff00ff, 0 0 60px #00ffff",
                xl: "0 0 40px #ff00ff, 0 0 80px #00ffff",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: true },
        style: "industrial",
    },

    // INK FLOW - Artistic Watercolor
    inkflow: {
        colors: {
            primary: "#1a1a1a",
            secondary: "#fb7185",
            background: "#f7f5f0",
            surface: "#ffffff",
            text: "#1a1a1a",
            textMuted: "#666666",
            border: "#e5e5e5",
            accent: "#38bdf8",
        },
        typography: {
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'Source Code Pro', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "3rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                md: "0 10px 15px -3px rgba(0, 0, 0, 0.08)",
                lg: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                xl: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
            },
        },
        effects: { blur: false, gradient: true, glassmorphism: false, scanlines: false },
        style: "soft",
    },

    // CRYSTAL CAVERN - Low-poly Geometric
    crystalcavern: {
        colors: {
            primary: "#0891b2",
            secondary: "#06b6d4",
            background: "#0f172a",
            surface: "#1e293b",
            text: "#ffffff",
            textMuted: "#94a3b8",
            border: "#334155",
            accent: "#0891b2",
        },
        typography: {
            fontFamily: "'Exo 2', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 20px rgba(8, 145, 178, 0.15)",
                md: "0 8px 30px rgba(8, 145, 178, 0.2)",
                lg: "0 12px 40px rgba(8, 145, 178, 0.25)",
                xl: "0 20px 60px rgba(8, 145, 178, 0.3)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // BLOCKPIXEL - Sharp Brutalist
    blockpixel: {
        colors: {
            primary: "#3b82f6",
            secondary: "#22c55e",
            background: "#1a1a1a",
            surface: "#ffffff",
            text: "#000000",
            textMuted: "#666666",
            border: "#000000",
            accent: "#f59e0b",
        },
        typography: {
            fontFamily: "'Courier New', Courier, monospace",
            fontFamilyMono: "'Courier New', Courier, monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "0px" },
            width: "2px",
            style: "solid",
        },
        shadows: {
            type: "brutalist",
            values: {
                sm: "2px 2px 0px 0px #000000",
                md: "4px 4px 0px 0px #000000",
                lg: "6px 6px 0px 0px #000000",
                xl: "8px 8px 0px 0px #000000",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "brutalist",
    },

    // ZENITH ABSTRACT - Artistic Editorial
    zenithabstract: {
        colors: {
            primary: "#FF3300",
            secondary: "#1a1a1a",
            background: "#F2F0EB",
            surface: "#ffffff",
            text: "#050505",
            textMuted: "#666666",
            border: "#1a1a1a",
            accent: "#FF3300",
        },
        typography: {
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "0px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "brutalist",
            values: {
                sm: "4px 4px 0px 0px #FF3300",
                md: "8px 8px 0px 0px #FF3300",
                lg: "12px 12px 0px 0px #FF3300",
                xl: "16px 16px 0px 0px #FF3300",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "brutalist",
    },

    // NOIR EDITORIAL - Monochrome High-Fashion
    noireditorial: {
        colors: {
            primary: "#ffffff",
            secondary: "#4a4a4a",
            background: "#0a0a0a",
            surface: "#1a1a1a",
            text: "#ffffff",
            textMuted: "#888888",
            border: "#333333",
            accent: "#ffffff",
        },
        typography: {
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", full: "0px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "none",
            values: { sm: "none", md: "none", lg: "none", xl: "none" },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "minimal",
    },

    // NEUMORPHIC NEXUS - Soft Tactile
    neumorphicnexus: {
        colors: {
            primary: "#6366f1",
            secondary: "#818cf8",
            background: "#e0e5ec",
            surface: "#e0e5ec",
            text: "#4d5b7c",
            textMuted: "#a3b1c6",
            border: "rgba(163, 177, 198, 0.3)",
            accent: "#6366f1",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "0px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "3px 3px 6px rgb(163,177,198,0.4), -3px -3px 6px rgba(255,255,255,0.4)",
                md: "6px 6px 12px rgb(163,177,198,0.5), -6px -6px 12px rgba(255,255,255,0.5)",
                lg: "9px 9px 16px rgb(163,177,198,0.6), -9px -9px 16px rgba(255,255,255,0.5)",
                xl: "12px 12px 20px rgb(163,177,198,0.7), -12px -12px 20px rgba(255,255,255,0.5)",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "soft",
    },

    // PRISM FLUX - Holographic Iridescent
    prismflux: {
        colors: {
            primary: "#ff6b00",
            secondary: "#48dbfb",
            background: "#0f0f23",
            surface: "rgba(255, 255, 255, 0.05)",
            text: "#ffffff",
            textMuted: "#54a0ff",
            border: "rgba(72, 219, 251, 0.3)",
            accent: "#ff6b6b",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px rgba(72, 219, 251, 0.2)",
                md: "0 0 20px rgba(255, 107, 107, 0.3)",
                lg: "0 0 30px rgba(72, 219, 251, 0.4)",
                xl: "0 0 40px rgba(255, 107, 107, 0.5)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // DUSK MIRAGE - Warm Sunset
    duskmirage: {
        colors: {
            primary: "#e8a87c",
            secondary: "#8b4a54",
            background: "#0d0d1a",
            surface: "rgba(196, 112, 90, 0.1)",
            text: "#f5f5f5",
            textMuted: "#c4705a",
            border: "rgba(232, 168, 124, 0.2)",
            accent: "#e8a87c",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "0.75rem", md: "1.25rem", lg: "1.75rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 6px rgba(232, 168, 124, 0.1)",
                md: "0 10px 15px rgba(232, 168, 124, 0.15)",
                lg: "0 20px 25px rgba(232, 168, 124, 0.2)",
                xl: "0 25px 50px rgba(232, 168, 124, 0.25)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // QUANTUM PULSE - Sci-Fi Terminal
    quantumpulse: {
        colors: {
            primary: "#00ffc8",
            secondary: "#00ddb0",
            background: "#05050f",
            surface: "rgba(0, 255, 200, 0.05)",
            text: "#ffffff",
            textMuted: "#00aa88",
            border: "#00ffc8",
            accent: "#00ffc8",
        },
        typography: {
            fontFamily: "'Orbitron', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "widest",
        },
        borders: {
            radius: { none: "2px", sm: "4px", md: "6px", lg: "8px", xl: "12px", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px rgba(0, 255, 200, 0.2)",
                md: "0 0 20px rgba(0, 255, 200, 0.3)",
                lg: "0 0 30px rgba(0, 255, 200, 0.4)",
                xl: "0 0 40px rgba(0, 255, 200, 0.5)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: true },
        style: "industrial",
    },

    // VELVET SHADOW - Luxury Royal
    velvetshadow: {
        colors: {
            primary: "#daa520",
            secondary: "#b8860b",
            background: "#0d0812",
            surface: "#1a0f20",
            text: "#ffffff",
            textMuted: "#b8860b",
            border: "#3a2a4a",
            accent: "#daa520",
        },
        typography: {
            fontFamily: "'Cormorant Garamond', serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "wide",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 15px rgba(218, 165, 32, 0.1)",
                md: "0 0 30px rgba(218, 165, 32, 0.2)",
                lg: "0 0 45px rgba(218, 165, 32, 0.3)",
                xl: "0 0 60px rgba(218, 165, 32, 0.4)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: false },
        style: "luxury",
    },

    // BENTO GRID PRO - Chrome Glass
    bentogridpro: {
        colors: {
            primary: "#c7c7ff",
            secondary: "#5b21b6",
            background: "#0b0b0f",
            surface: "rgba(255, 255, 255, 0.03)",
            text: "#ffffff",
            textMuted: "#a1a1aa",
            border: "rgba(199, 199, 255, 0.2)",
            accent: "#c7c7ff",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 20px rgba(199, 199, 255, 0.1)",
                md: "0 8px 30px rgba(199, 199, 255, 0.15)",
                lg: "0 12px 40px rgba(199, 199, 255, 0.2)",
                xl: "0 20px 60px rgba(199, 199, 255, 0.25)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // LUMINA GLASS - Mint Ocean
    luminaglass: {
        colors: {
            primary: "#a7f3d0",
            secondary: "#38bdf8",
            background: "#07070a",
            surface: "rgba(167, 243, 208, 0.05)",
            text: "#ffffff",
            textMuted: "#38bdf8",
            border: "rgba(167, 243, 208, 0.2)",
            accent: "#a7f3d0",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 15px rgba(167, 243, 208, 0.15)",
                md: "0 0 30px rgba(167, 243, 208, 0.2)",
                lg: "0 0 45px rgba(167, 243, 208, 0.25)",
                xl: "0 0 60px rgba(167, 243, 208, 0.3)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // LIQUID METAL - Reflective Silver
    liquidmetal: {
        colors: {
            primary: "#ffffff",
            secondary: "#b0b0b0",
            background: "#e0e0e0",
            surface: "rgba(255, 255, 255, 0.6)",
            text: "#000000",
            textMuted: "#666666",
            border: "rgba(0, 0, 0, 0.1)",
            accent: "#ffffff",
        },
        typography: {
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 600, bold: 800 },
            letterSpacing: "tighter",
        },
        borders: {
            radius: { none: "0px", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 4px 12px rgba(0, 0, 0, 0.05)",
                md: "0 10px 25px rgba(0, 0, 0, 0.1)",
                lg: "0 20px 40px rgba(0, 0, 0, 0.12)",
                xl: "0 30px 60px rgba(0, 0, 0, 0.15)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },

    // CYBERPUNK - Neon Matrix
    cyberpunk: {
        colors: {
            primary: "#00ffff",
            secondary: "#ff00ff",
            background: "#030014",
            surface: "rgba(0, 255, 255, 0.05)",
            text: "#00ffff",
            textMuted: "#ff00ff",
            border: "#00ffff",
            accent: "#ffff00",
        },
        typography: {
            fontFamily: "'Orbitron', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "widest",
        },
        borders: {
            radius: { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px", full: "9999px" },
            width: "2px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 10px #00ffff",
                md: "0 0 20px #ff00ff",
                lg: "0 0 30px #00ffff, 0 0 50px #ff00ff",
                xl: "0 0 40px #00ffff, 0 0 80px #ff00ff",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: false, scanlines: true },
        style: "industrial",
    },

    // SWISS PLATINUM - Refined Metal
    swissplatinum: {
        colors: {
            primary: "#ffffff",
            secondary: "#999999",
            background: "#e2e2e2",
            surface: "#ffffff",
            text: "#333333",
            textMuted: "#666666",
            border: "#d1d1d1",
            accent: "#333333",
        },
        typography: {
            fontFamily: "'Helvetica Neue', Arial, sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 700 },
            letterSpacing: "tight",
        },
        borders: {
            radius: { none: "0px", sm: "2px", md: "4px", lg: "6px", xl: "8px", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "soft",
            values: {
                sm: "0 2px 5px rgba(0,0,0,0.05)",
                md: "0 4px 10px rgba(0,0,0,0.08)",
                lg: "0 8px 20px rgba(0,0,0,0.1)",
                xl: "0 12px 30px rgba(0,0,0,0.12)",
            },
        },
        effects: { blur: false, gradient: false, glassmorphism: false, scanlines: false },
        style: "minimal",
    },

    // ETHEREAL AURORA - Borealis
    etherealaurora: {
        colors: {
            primary: "#38bdf8",
            secondary: "#a855f7",
            background: "#0f172a",
            surface: "rgba(56, 189, 248, 0.1)",
            text: "#ffffff",
            textMuted: "#38bdf8",
            border: "rgba(168, 85, 247, 0.3)",
            accent: "#ffffff",
        },
        typography: {
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
            fontWeight: { normal: 400, medium: 500, bold: 600 },
            letterSpacing: "normal",
        },
        borders: {
            radius: { none: "0px", sm: "1rem", md: "1.5rem", lg: "2rem", xl: "2.5rem", full: "9999px" },
            width: "1px",
            style: "solid",
        },
        shadows: {
            type: "glow",
            values: {
                sm: "0 0 15px rgba(56, 189, 248, 0.2)",
                md: "0 0 30px rgba(168, 85, 247, 0.3)",
                lg: "0 0 50px rgba(56, 189, 248, 0.4)",
                xl: "0 0 80px rgba(168, 85, 247, 0.5)",
            },
        },
        effects: { blur: true, gradient: true, glassmorphism: true, scanlines: false },
        style: "glass",
    },
};

// ============================================
// WIDGET STYLE CALCULATOR
// DNA'dan widget stilleri hesaplar
// ============================================

function computeWidgetStyles(dna: ThemeDNA): WidgetThemeConfig {
    const isDark = dna.colors.background.toLowerCase().includes("#0") ||
        dna.colors.background.toLowerCase().includes("#1") ||
        dna.colors.background.toLowerCase().includes("#2") ||
        dna.colors.background.includes("rgba(0") ||
        dna.colors.background.toLowerCase().includes("black");

    // Glassmorphism background calculation
    // Ensure we have a translucent background if glassmorphism is on
    let containerBg = dna.colors.surface;
    if (dna.effects.glassmorphism && !containerBg.startsWith("rgba")) {
        // Convert hex to rgba-like if possible, or just append opacity if using simple hex
        // For simplicity in this logic, we assume the input hex is 6 digits
        // A robust system would use a color manipulation library, but here we do a simple heuristic
        containerBg = isDark ? `${dna.colors.surface}B3` : `${dna.colors.surface}CC`; // ~70-80% opacity
    }

    return {
        container: {
            background: containerBg,
            borderRadius: dna.borders.radius.xl,
            borderWidth: dna.borders.width,
            borderColor: dna.colors.border,
            boxShadow: dna.shadows.values.lg,
            backdropBlur: dna.effects.blur ? "blur(20px)" : "none",
        },

        header: {
            iconBackground: dna.colors.primary,
            iconColor: isDark ? "#000000" : "#ffffff", // Dynamic icon text color
            titleColor: dna.colors.text,
            subtitleColor: dna.colors.textMuted,
        },

        button: {
            primary: {
                background: dna.colors.primary,
                color: isDark ? "#000000" : "#ffffff", // Dynamic button text color
                borderRadius: dna.borders.radius.lg,
                hoverBackground: dna.colors.accent,
            },
            secondary: {
                background: dna.effects.glassmorphism ? "rgba(255,255,255,0.1)" : dna.colors.surface,
                color: dna.colors.text,
                borderRadius: dna.borders.radius.lg,
            },
        },

        input: {
            background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
            borderRadius: dna.borders.radius.lg,
            borderColor: dna.colors.border,
            focusBorderColor: dna.colors.primary,
            textColor: dna.colors.text,
            placeholderColor: dna.colors.textMuted,
        },

        card: {
            background: dna.effects.glassmorphism ? "rgba(255,255,255,0.03)" : dna.colors.surface,
            borderRadius: dna.borders.radius.xl,
            borderColor: dna.colors.border,
            hoverShadow: dna.shadows.values.xl,
        },

        badge: {
            background: `${dna.colors.primary}20`, // 12% Opacity
            color: dna.colors.primary,
            borderRadius: dna.borders.radius.full,
        },

        text: {
            primary: dna.colors.text,
            secondary: dna.colors.textMuted,
            accent: dna.colors.primary,
            fontFamily: dna.typography.fontFamily,
            fontFamilyMono: dna.typography.fontFamilyMono,
        },
    };
}

// ============================================
// PUBLIC API
// ============================================

import { CUSTOM_THEME_OVERRIDES } from "./overrides";

// ... (imports remain)

/**
 * Tema adına göre widget theme config döndürür
 */
export function getWidgetTheme(themeName: string): WidgetThemeConfig {
    const normalizedName = themeName.toLowerCase().replace(/[^a-z0-9]/g, "");

    // Check for manual overrides first (for top 10 themes)
    if (CUSTOM_THEME_OVERRIDES[normalizedName]) {
        return CUSTOM_THEME_OVERRIDES[normalizedName];
    }

    const dna = THEME_DNA_PRESETS[normalizedName] || THEME_DNA_PRESETS["minimalglass"];
    return computeWidgetStyles(dna);
}

/**
 * Tema DNA'sını döndürür
 */
export function getThemeDNA(themeName: string): ThemeDNA | null {
    const normalizedName = themeName.toLowerCase().replace(/[^a-z0-9]/g, "");
    return THEME_DNA_PRESETS[normalizedName] || null;
}

/**
 * Mevcut tüm tema isimlerini döndürür
 */
export function getAvailableThemes(): string[] {
    return Object.keys(THEME_DNA_PRESETS);
}

/**
 * Default tema config'i döndürür (fallback için)
 */
export function getDefaultWidgetTheme(): WidgetThemeConfig {
    return computeWidgetStyles(THEME_DNA_PRESETS["minimalglass"]);
}

