import { WidgetThemeConfig } from "./types";

export const CUSTOM_THEME_OVERRIDES: Record<string, WidgetThemeConfig> = {
    blockpixel: {
        container: {
            background: "rgba(10, 10, 10, 0.8)", // #0a0a0a transparan (IDE Header ile uyumlu)
            borderRadius: "8px", // Biraz kavis, terminal ekranı hissi
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.1)", // İnce beyaz/gri kenarlık
            boxShadow: "inset 0 0 20px rgba(0, 0, 0, 0.5)", // İçeri doğru derinlik hissi
            backdropBlur: "8px", // Arkadaki scanline efektini hafif gösterir
        },
        header: {
            iconBackground: "rgba(255, 255, 255, 0.05)", // white/5
            iconColor: "#60a5fa", // text-blue-400 (Sistem accent rengi)
            titleColor: "#ffffff",
            subtitleColor: "rgba(255, 255, 255, 0.5)", // text-white/50
        },
        button: {
            primary: {
                background: "#111111", // Koyu buton
                color: "#ffffff",
                borderRadius: "4px",
                hoverBackground: "#1a1a1a", // Hover durumu
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#a1a1aa", // zinc-400
                borderRadius: "4px",
            },
        },
        input: {
            background: "#050505", // En koyu zemin (Editor içi gibi)
            borderRadius: "4px",
            borderColor: "rgba(255, 255, 255, 0.1)",
            focusBorderColor: "#3b82f6", // Mavi focus glow
            textColor: "#ffffff",
            placeholderColor: "rgba(255, 255, 255, 0.3)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.05)", // white/5 (Widget içindeki alt öğeler için)
            borderRadius: "6px",
            borderColor: "rgba(255, 255, 255, 0.05)",
            hoverShadow: "0 0 0 1px rgba(255, 255, 255, 0.2)", // Neon seçim efekti
        },
        badge: {
            background: "#000000",
            color: "#10b981", // text-emerald-500 (ON pulse animasyonu ile uyumlu)
            borderRadius: "4px",
        },
        text: {
            primary: "#e4e4e7", // zinc-200 (Çok sert beyaz göz yormaması için)
            secondary: "rgba(255, 255, 255, 0.4)", // text-white/40
            accent: "#60a5fa", // Mavi vurgu
            fontFamily: "var(--font-mono), 'Courier New', Courier, monospace",
            fontFamilyMono: "var(--font-mono), 'Courier New', Courier, monospace",
        },
    },
    minimalglass: {
        container: {
            background: "rgba(255, 255, 255, 0.15)",
            borderRadius: "24px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.2)",
            boxShadow: "0 0px 32px 0 rgba(0, 0, 0, 0.08)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "rgba(99, 102, 241, 0.2)",
            iconColor: "#6366f1",
            titleColor: "#1a1a1a",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#6366f1",
                color: "#ffffff",
                borderRadius: "16px",
                hoverBackground: "#4f46e5",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.5)",
                color: "#1a1a1a",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.3)",
            borderRadius: "16px",
            borderColor: "rgba(255, 255, 255, 0.4)",
            focusBorderColor: "#6366f1",
            textColor: "#1a1a1a",
            placeholderColor: "#888888",
        },
        card: {
            background: "rgba(255, 255, 255, 0.4)",
            borderRadius: "20px",
            borderColor: "rgba(255, 255, 255, 0.3)",
            hoverShadow: "0 8px 24px 0 rgba(31, 38, 135, 0.1)",
        },
        badge: {
            background: "rgba(99, 102, 241, 0.1)",
            color: "#6366f1",
            borderRadius: "9999px",
        },
        text: {
            primary: "#1a1a1a",
            secondary: "#666666",
            accent: "#6366f1",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    neobrutal: {
        container: {
            background: "#facc15",
            borderRadius: "8px",
            borderWidth: "3px",
            borderColor: "#000000",
            boxShadow: "10px 10px 0px 0px #000000",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#000000",
            iconColor: "#facc15",
            titleColor: "#000000",
            subtitleColor: "#333333",
        },
        button: {
            primary: {
                background: "#000000",
                color: "#ffffff",
                borderRadius: "4px",
                hoverBackground: "#333333",
            },
            secondary: {
                background: "#ffffff",
                color: "#000000",
                borderRadius: "4px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "4px",
            borderColor: "#000000",
            focusBorderColor: "#ef4444",
            textColor: "#000000",
            placeholderColor: "#666666",
        },
        card: {
            background: "#ffffff",
            borderRadius: "6px",
            borderColor: "#000000",
            hoverShadow: "4px 4px 0px 0px #000000",
        },
        badge: {
            background: "#ef4444",
            color: "#ffffff",
            borderRadius: "0px",
        },
        text: {
            primary: "#000000",
            secondary: "#333333",
            accent: "#ef4444",
            fontFamily: "'Space Grotesk', sans-serif",
            fontFamilyMono: "'Space Mono', monospace",
        },
    },
    vanguardarchive: {
        container: {
            background: "#000000",
            borderRadius: "0px",
            borderWidth: "2px",
            borderColor: "#ffffff",
            boxShadow: "6px 6px 0px 0px #ffffff",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#FFD700",
            iconColor: "#000000",
            titleColor: "#ffffff",
            subtitleColor: "#888888",
        },
        button: {
            primary: {
                background: "#FFD700",
                color: "#000000",
                borderRadius: "0px",
                hoverBackground: "#E6C200",
            },
            secondary: {
                background: "#111111",
                color: "#ffffff",
                borderRadius: "0px",
            },
        },
        input: {
            background: "#111111",
            borderRadius: "0px",
            borderColor: "#ffffff",
            focusBorderColor: "#FFD700",
            textColor: "#ffffff",
            placeholderColor: "#666666",
        },
        card: {
            background: "#111111",
            borderRadius: "0px",
            borderColor: "#ffffff",
            hoverShadow: "4px 4px 0px 0px #FFD700",
        },
        badge: {
            background: "#FFD700",
            color: "#000000",
            borderRadius: "0px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#888888",
            accent: "#FFD700",
            fontFamily: "'Space Grotesk', sans-serif",
            fontFamilyMono: "'Space Mono', monospace",
        },
    },
    swissclean: {
        container: {
            background: "#ffffff",
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "#e5e5e5",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#dc2626",
            iconColor: "#ffffff",
            titleColor: "#000000",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#000000",
                color: "#ffffff",
                borderRadius: "0px",
                hoverBackground: "#333333",
            },
            secondary: {
                background: "#f5f5f5",
                color: "#000000",
                borderRadius: "0px",
            },
        },
        input: {
            background: "#f9fafb",
            borderRadius: "0px",
            borderColor: "#e5e5e5",
            focusBorderColor: "#000000",
            textColor: "#000000",
            placeholderColor: "#9ca3af",
        },
        card: {
            background: "#ffffff",
            borderRadius: "0px",
            borderColor: "#e5e5e5",
            hoverShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
        },
        badge: {
            background: "#f3f4f6",
            color: "#000000",
            borderRadius: "0px",
        },
        text: {
            primary: "#000000",
            secondary: "#666666",
            accent: "#dc2626",
            fontFamily: "'Helvetica Neue', Arial, sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    cyberglitch: {
        container: {
            background: "rgba(5, 5, 5, 0.85)", // #050505 tabanlı derin siyah terminal arkaplanı
            borderRadius: "0px", // Kesinlikle 0px, donanım / mainframe hissi
            borderWidth: "1px",
            borderColor: "rgba(0, 255, 65, 0.3)", // Ana TSX'deki #00ff41/30 ile aynı
            boxShadow: "0 0 30px rgba(0, 255, 65, 0.05), inset 0 0 20px rgba(0, 255, 65, 0.02)", // Hem iç hem dış neon parlama
            backdropBlur: "blur(12px)",
        },
        header: {
            iconBackground: "rgba(0, 255, 65, 0.1)", // Terminal yeşili transparan
            iconColor: "#00ff41", // Matrix yeşili
            titleColor: "#f4f4f5", // Beyaz (Okunabilirlik için, ana başlıklar gibi)
            subtitleColor: "rgba(0, 255, 65, 0.6)", // Soluk terminal yeşili
        },
        button: {
            primary: {
                background: "rgba(0, 255, 65, 0.1)",
                color: "#00ff41",
                borderRadius: "0px", // Keskin köşeler
                hoverBackground: "#00ff41", // Hover'da tamamen yeşile dönüp yazıyı siyah yapma hissi (TSX'deki gibi)
            },
            secondary: {
                background: "rgba(2, 2, 2, 0.8)", // İç içe geçmiş siyah pencereler
                color: "rgba(0, 255, 65, 0.8)", // Magenta yerine terminal yeşili
                borderRadius: "0px",
            },
        },
        input: {
            background: "rgba(2, 2, 2, 0.9)", // Terminal komut satırı derinliği (#020202)
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 65, 0.3)",
            focusBorderColor: "#00ff41", // Focus olunca tam parlak yeşil
            textColor: "#00ff41", // Yazılan yazılar yeşil
            placeholderColor: "rgba(0, 255, 65, 0.4)", // Bekleyen komut yazısı
        },
        card: {
            background: "rgba(5, 5, 5, 0.8)", // Alt modül çerçeveleri
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 65, 0.2)", // İnce kılavuz çizgileri
            hoverShadow: "0 0 20px rgba(0, 255, 65, 0.15)", // Üzerine gelince Matrix parlaması
        },
        badge: {
            background: "rgba(0, 255, 65, 0.15)",
            color: "#00ff41",
            borderRadius: "0px",
        },
        text: {
            primary: "#f4f4f5", // Ana okunabilir metinler yumuşak beyaz
            secondary: "rgba(0, 255, 65, 0.7)", // Alt başlıklar soluk yeşil
            accent: "#00ff41", // Vurgular tam Matrix yeşili
            fontFamily: "'Share Tech Mono', monospace", // TSX içindeki monospace fontuyla birebir aynı
            fontFamilyMono: "'Share Tech Mono', monospace",
        },
    },
    zenithabstract: {
        container: {
            background: "linear-gradient(135deg, #F2F0EB 0%, #E6E4DD 100%)",
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "#1a1a1a",
            boxShadow: "16px 16px 0px 0px #FF3300",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#FF3300",
            iconColor: "#F2F0EB",
            titleColor: "#050505",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#050505",
                color: "#F2F0EB",
                borderRadius: "9999px",
                hoverBackground: "#FF3300",
            },
            secondary: {
                background: "#ffffff",
                color: "#050505",
                borderRadius: "9999px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "0px",
            borderColor: "#1a1a1a",
            focusBorderColor: "#FF3300",
            textColor: "#050505",
            placeholderColor: "#888888",
        },
        card: {
            background: "#ffffff",
            borderRadius: "0px",
            borderColor: "#1a1a1a",
            hoverShadow: "4px 4px 0px 0px #050505",
        },
        badge: {
            background: "#FF3300",
            color: "#F2F0EB",
            borderRadius: "0px",
        },
        text: {
            primary: "#050505",
            secondary: "#444444",
            accent: "#FF3300",
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    titanforge: {
        container: {
            background: "#050505",
            borderRadius: "4px",
            borderWidth: "2px",
            borderColor: "#ff6b00",
            boxShadow: "0 0 30px rgba(255, 107, 0, 0.1), inset 0 0 10px rgba(255, 107, 0, 0.05)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#ff6b00",
            iconColor: "#000000",
            titleColor: "#ffffff",
            subtitleColor: "#888888",
        },
        button: {
            primary: {
                background: "#ff6b00",
                color: "#000000",
                borderRadius: "2px",
                hoverBackground: "#e66000",
            },
            secondary: {
                background: "#2a2a2a",
                color: "#ffffff",
                borderRadius: "2px",
            },
        },
        input: {
            background: "#000000",
            borderRadius: "0px",
            borderColor: "#333333",
            focusBorderColor: "#ff6b00",
            textColor: "#ffffff",
            placeholderColor: "#555555",
        },
        card: {
            background: "#1a1a1a",
            borderRadius: "0px",
            borderColor: "#333333",
            hoverShadow: "0 0 15px rgba(255, 107, 0, 0.2)",
        },
        badge: {
            background: "rgba(255, 107, 0, 0.15)",
            color: "#ff6b00",
            borderRadius: "2px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#888888",
            accent: "#ff6b00",
            fontFamily: "'Bebas Neue', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    quantumpulse: {
        container: {
            background: "rgba(5, 5, 15, 0.6)",
            borderRadius: "8px",
            borderWidth: "1px",
            borderColor: "#00ffc8",
            boxShadow: "0 0 30px rgba(0, 255, 200, 0.2), inset 0 0 15px rgba(0, 255, 200, 0.1)",
            backdropBlur: "blur(20px)",
        },
        header: {
            iconBackground: "rgba(0, 255, 200, 0.2)",
            iconColor: "#00ffc8",
            titleColor: "#00ffc8",
            subtitleColor: "#00aa88",
        },
        button: {
            primary: {
                background: "rgba(0, 255, 200, 0.1)",
                color: "#00ffc8",
                borderRadius: "4px",
                hoverBackground: "rgba(0, 255, 200, 0.2)",
            },
            secondary: {
                background: "rgba(0, 0, 0, 0.5)",
                color: "#ffffff",
                borderRadius: "4px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.6)",
            borderRadius: "4px",
            borderColor: "#00ffc8",
            focusBorderColor: "#ffffff",
            textColor: "#00ffc8",
            placeholderColor: "rgba(0, 255, 200, 0.3)",
        },
        card: {
            background: "rgba(0, 40, 30, 0.2)",
            borderRadius: "4px",
            borderColor: "rgba(0, 255, 200, 0.3)",
            hoverShadow: "0 0 15px rgba(0, 255, 200, 0.4)",
        },
        badge: {
            background: "rgba(0, 255, 200, 0.1)",
            color: "#00ffc8",
            borderRadius: "2px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#00aa88",
            accent: "#00ffc8",
            fontFamily: "'Orbitron', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    velvetshadow: {
        container: {
            background: "linear-gradient(135deg, rgba(13, 8, 18, 0.95) 0%, rgba(26, 15, 32, 0.9) 100%)",
            borderRadius: "32px",
            borderWidth: "1px",
            borderColor: "rgba(218, 165, 32, 0.15)",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(218, 165, 32, 0.1)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #daa520 0%, #b8860b 100%)",
            iconColor: "#0d0812",
            titleColor: "#ffffff",
            subtitleColor: "#b8860b",
        },
        button: {
            primary: {
                background: "linear-gradient(135deg, #daa520 0%, #b8860b 100%)",
                color: "#0d0812",
                borderRadius: "16px",
                hoverBackground: "#c5941c",
            },
            secondary: {
                background: "#1a0f20",
                color: "#daa520",
                borderRadius: "16px",
            },
        },
        input: {
            background: "#1a0f20",
            borderRadius: "12px",
            borderColor: "#3a2a4a",
            focusBorderColor: "#daa520",
            textColor: "#ffffff",
            placeholderColor: "#4a3a5a",
        },
        card: {
            background: "linear-gradient(to bottom right, #1a0f20, #0d0812)",
            borderRadius: "24px",
            borderColor: "#3a2a4a",
            hoverShadow: "0 10px 30px rgba(218, 165, 32, 0.1)",
        },
        badge: {
            background: "rgba(218, 165, 32, 0.15)",
            color: "#daa520",
            borderRadius: "12px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#b8860b",
            accent: "#daa520",
            fontFamily: "'Cormorant Garamond', serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    bentogridpro: {
        container: {
            background: "rgba(11, 11, 15, 0.5)",
            borderRadius: "24px",
            borderWidth: "1px",
            borderColor: "rgba(199, 199, 255, 0.2)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(199, 199, 255, 0.1)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "#c7c7ff",
            iconColor: "#0b0b0f",
            titleColor: "#ffffff",
            subtitleColor: "#a1a1aa",
        },
        button: {
            primary: {
                background: "#c7c7ff",
                color: "#0b0b0f",
                borderRadius: "16px",
                hoverBackground: "#b5b5ff",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#c7c7ff",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.4)",
            borderRadius: "14px",
            borderColor: "rgba(199, 199, 255, 0.2)",
            focusBorderColor: "#c7c7ff",
            textColor: "#ffffff",
            placeholderColor: "rgba(199, 199, 255, 0.3)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: "20px",
            borderColor: "rgba(199, 199, 255, 0.1)",
            hoverShadow: "0 8px 24px rgba(199, 199, 255, 0.1)",
        },
        badge: {
            background: "rgba(199, 199, 255, 0.1)",
            color: "#c7c7ff",
            borderRadius: "8px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#a1a1aa",
            accent: "#c7c7ff",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
    luminaglass: {
        container: {
            background: "rgba(10, 10, 12, 0.4)",
            borderRadius: "24px",
            borderWidth: "1px",
            borderColor: "rgba(167, 243, 208, 0.2)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "#a7f3d0",
            iconColor: "#07070a",
            titleColor: "#ffffff",
            subtitleColor: "#38bdf8",
        },
        button: {
            primary: {
                background: "#a7f3d0",
                color: "#07070a",
                borderRadius: "16px",
                hoverBackground: "#96e2bf",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#a7f3d0",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.4)",
            borderRadius: "14px",
            borderColor: "rgba(167, 243, 208, 0.2)",
            focusBorderColor: "#a7f3d0",
            textColor: "#ffffff",
            placeholderColor: "rgba(167, 243, 208, 0.3)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: "20px",
            borderColor: "rgba(167, 243, 208, 0.1)",
            hoverShadow: "0 8px 24px rgba(167, 243, 208, 0.15)",
        },
        badge: {
            background: "rgba(167, 243, 208, 0.1)",
            color: "#a7f3d0",
            borderRadius: "8px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#38bdf8",
            accent: "#a7f3d0",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    inkflow: {
        container: {
            background: "#f7f5f0",
            borderRadius: "32px",
            borderWidth: "1px",
            borderColor: "#e5e5e5",
            boxShadow: "0 10px 40px rgba(0,0,0,0.05)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#1a1a1a",
            iconColor: "#f7f5f0",
            titleColor: "#1a1a1a",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#1a1a1a",
                color: "#f7f5f0",
                borderRadius: "999px",
                hoverBackground: "#333333",
            },
            secondary: {
                background: "#ffffff",
                color: "#1a1a1a",
                borderRadius: "999px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "16px",
            borderColor: "#e5e5e5",
            focusBorderColor: "#1a1a1a",
            textColor: "#1a1a1a",
            placeholderColor: "#999999",
        },
        card: {
            background: "#ffffff",
            borderRadius: "24px",
            borderColor: "#f0f0f0",
            hoverShadow: "0 8px 30px rgba(0,0,0,0.08)",
        },
        badge: {
            background: "rgba(26, 26, 26, 0.05)",
            color: "#1a1a1a",
            borderRadius: "12px",
        },
        text: {
            primary: "#1a1a1a",
            secondary: "#666666",
            accent: "#fb7185",
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'Source Code Pro', monospace",
        },
    },
    liquidmetal: {
        container: {
            background: "rgba(224, 224, 224, 0.2)",
            borderRadius: "28px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.4)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2), inset 0 0 20px rgba(255, 255, 255, 0.1)",
            backdropBlur: "blur(32px)",
        },
        header: {
            iconBackground: "#ffffff",
            iconColor: "#000000",
            titleColor: "#000000",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#ffffff",
                color: "#000000",
                borderRadius: "14px",
                hoverBackground: "#f0f0f0",
            },
            secondary: {
                background: "rgba(0, 0, 0, 0.05)",
                color: "#000000",
                borderRadius: "14px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.4)",
            borderRadius: "12px",
            borderColor: "rgba(255, 255, 255, 0.5)",
            focusBorderColor: "#000000",
            textColor: "#000000",
            placeholderColor: "rgba(0, 0, 0, 0.3)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.4)",
            borderRadius: "20px",
            borderColor: "rgba(255, 255, 255, 0.3)",
            hoverShadow: "0 10px 25px rgba(0, 0, 0, 0.08)",
        },
        badge: {
            background: "rgba(255, 255, 255, 0.5)",
            color: "#000000",
            borderRadius: "8px",
        },
        text: {
            primary: "#000000",
            secondary: "#666666",
            accent: "#000000",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    noirlux: {
        container: {
            background: "linear-gradient(180deg, #050505 0%, #000000 100%)",
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.1)",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.9), inset 0 0 0 1px rgba(255, 255, 255, 0.05)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#ffffff",
            iconColor: "#000000",
            titleColor: "#ffffff",
            subtitleColor: "#888888",
        },
        button: {
            primary: {
                background: "#ffffff",
                color: "#000000",
                borderRadius: "0px",
                hoverBackground: "#e0e0e0",
            },
            secondary: {
                background: "#1a1a1a",
                color: "#ffffff",
                borderRadius: "0px",
            },
        },
        input: {
            background: "#0a0a0a",
            borderRadius: "0px",
            borderColor: "#333333",
            focusBorderColor: "#ffffff",
            textColor: "#ffffff",
            placeholderColor: "#666666",
        },
        card: {
            background: "#050505",
            borderRadius: "0px",
            borderColor: "#333333",
            hoverShadow: "0 0 0 1px #ffffff",
        },
        badge: {
            background: "#333333",
            color: "#ffffff",
            borderRadius: "0px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#888888",
            accent: "#ffffff",
            fontFamily: "'Playfair Display', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    cyberpunk: {
        container: {
            background: "rgba(3, 0, 20, 0.6)",
            borderRadius: "0px",
            borderWidth: "2px",
            borderColor: "#00ffff",
            boxShadow: "0 0 25px rgba(255, 0, 255, 0.4), inset 0 0 15px rgba(0, 255, 255, 0.2)",
            backdropBlur: "blur(20px)",
        },
        header: {
            iconBackground: "rgba(0, 255, 255, 0.2)",
            iconColor: "#00ffff",
            titleColor: "#00ffff",
            subtitleColor: "#ff00ff",
        },
        button: {
            primary: {
                background: "rgba(255, 0, 255, 0.15)",
                color: "#00ffff",
                borderRadius: "0px",
                hoverBackground: "rgba(255, 0, 255, 0.3)",
            },
            secondary: {
                background: "rgba(0, 255, 255, 0.1)",
                color: "#ffff00",
                borderRadius: "0px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.8)",
            borderRadius: "0px",
            borderColor: "#ff00ff",
            focusBorderColor: "#00ffff",
            textColor: "#00ffff",
            placeholderColor: "rgba(255, 0, 255, 0.5)",
        },
        card: {
            background: "rgba(10, 0, 20, 0.4)",
            borderRadius: "0px",
            borderColor: "#00ffff",
            hoverShadow: "0 0 15px #00ffff",
        },
        badge: {
            background: "rgba(255, 255, 0, 0.1)",
            color: "#ffff00",
            borderRadius: "0px",
        },
        text: {
            primary: "#00ffff",
            secondary: "#ff00ff",
            accent: "#ffff00",
            fontFamily: "'Orbitron', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
    hologlass: {
        container: {
            background: "rgba(255, 255, 255, 0.1)",
            borderRadius: "32px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.3)",
            boxShadow: "0 8px 32px rgba(232, 121, 249, 0.25)",
            backdropBlur: "blur(28px)",
        },
        header: {
            iconBackground: "rgba(232, 121, 249, 0.3)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#e0e0e0",
        },
        button: {
            primary: {
                background: "rgba(232, 121, 249, 0.5)",
                color: "#ffffff",
                borderRadius: "16px",
                hoverBackground: "rgba(232, 121, 249, 0.7)",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.1)",
                color: "#ffffff",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.1)",
            borderRadius: "14px",
            borderColor: "rgba(255, 255, 255, 0.2)",
            focusBorderColor: "#ffffff",
            textColor: "#ffffff",
            placeholderColor: "rgba(255, 255, 255, 0.4)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.1)",
            borderRadius: "24px",
            borderColor: "rgba(255, 255, 255, 0.1)",
            hoverShadow: "0 8px 30px rgba(232, 121, 249, 0.25)",
        },
        badge: {
            background: "rgba(232, 121, 249, 0.2)",
            color: "#ffffff",
            borderRadius: "12px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#e0e0e0",
            accent: "#a5f3fc",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    midnightvelvet: {
        container: {
            background: "linear-gradient(135deg, #0d0812 0%, #1a0f20 100%)",
            borderRadius: "30px",
            borderWidth: "1px",
            borderColor: "rgba(218, 165, 32, 0.2)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.8), inset 0 0 20px rgba(218, 165, 32, 0.05)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "#daa520",
            iconColor: "#0d0812",
            titleColor: "#f5f5dc",
            subtitleColor: "#b8a88a",
        },
        button: {
            primary: {
                background: "#daa520",
                color: "#0d0812",
                borderRadius: "15px",
                hoverBackground: "#b38728",
            },
            secondary: {
                background: "rgba(218, 165, 32, 0.1)",
                color: "#daa520",
                borderRadius: "15px",
            },
        },
        input: {
            background: "#1a0b1f",
            borderRadius: "12px",
            borderColor: "#2a1f30",
            focusBorderColor: "#daa520",
            textColor: "#f5f5dc",
            placeholderColor: "#4a3a5a",
        },
        card: {
            background: "linear-gradient(135deg, #1a0b1f, #0d0812)",
            borderRadius: "22px",
            borderColor: "rgba(218, 165, 32, 0.1)",
            hoverShadow: "0 10px 40px rgba(218, 165, 32, 0.15)",
        },
        badge: {
            background: "rgba(218, 165, 32, 0.1)",
            color: "#daa520",
            borderRadius: "10px",
        },
        text: {
            primary: "#f5f5dc",
            secondary: "#b8a88a",
            accent: "#daa520",
            fontFamily: "'Cormorant Garamond', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    swissplatinum: {
        container: {
            background: "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
            borderRadius: "2px",
            borderWidth: "1px",
            borderColor: "#d1d1d1",
            boxShadow: "0 10px 30px rgba(0,0,0,0.06), inset 0 0 20px rgba(255,255,255,0.5)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#333333",
            iconColor: "#ffffff",
            titleColor: "#333333",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#333333",
                color: "#ffffff",
                borderRadius: "2px",
                hoverBackground: "#000000",
            },
            secondary: {
                background: "#f5f5f5",
                color: "#333333",
                borderRadius: "2px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "0px",
            borderColor: "#d1d1d1",
            focusBorderColor: "#333333",
            textColor: "#333333",
            placeholderColor: "#999999",
        },
        card: {
            background: "#fafafa",
            borderRadius: "4px",
            borderColor: "#e5e5e5",
            hoverShadow: "0 6px 15px rgba(0,0,0,0.07)",
        },
        badge: {
            background: "#e2e2e2",
            color: "#333333",
            borderRadius: "0px",
        },
        text: {
            primary: "#333333",
            secondary: "#666666",
            accent: "#333333",
            fontFamily: "'Helvetica Neue', Arial, sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    zenithpro: {
        container: {
            background: "rgba(3, 3, 3, 0.45)",
            borderRadius: "28px",
            borderWidth: "1px",
            borderColor: "rgba(139, 92, 246, 0.2)",
            boxShadow: "0 15px 50px rgba(0,0,0,0.7), 0 0 30px rgba(139, 92, 246, 0.05)",
            backdropBlur: "blur(40px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#a1a1aa",
        },
        button: {
            primary: {
                background: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)",
                color: "#ffffff",
                borderRadius: "16px",
                hoverBackground: "linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#ffffff",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.4)",
            borderRadius: "14px",
            borderColor: "rgba(139, 92, 246, 0.2)",
            focusBorderColor: "#8b5cf6",
            textColor: "#ffffff",
            placeholderColor: "rgba(161, 161, 170, 0.5)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: "20px",
            borderColor: "rgba(139, 92, 246, 0.1)",
            hoverShadow: "0 10px 30px rgba(139, 92, 246, 0.2)",
        },
        badge: {
            background: "rgba(139, 92, 246, 0.15)",
            color: "#8b5cf6",
            borderRadius: "10px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#a1a1aa",
            accent: "#d946ef",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
    retrohorizon: {
        container: {
            background: "rgba(18, 0, 36, 0.5)",
            borderRadius: "12px",
            borderWidth: "2px",
            borderColor: "#ff00ff",
            boxShadow: "0 0 30px rgba(255, 0, 255, 0.3), 0 0 50px rgba(0, 255, 255, 0.2)",
            backdropBlur: "blur(16px)",
        },
        header: {
            iconBackground: "#ff00ff",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#cc99ff",
        },
        button: {
            primary: {
                background: "#ff00ff",
                color: "#ffffff",
                borderRadius: "4px",
                hoverBackground: "#e600e6",
            },
            secondary: {
                background: "#00ffff",
                color: "#ffffff",
                borderRadius: "4px",
            },
        },
        input: {
            background: "rgba(0,0,0,0.6)",
            borderRadius: "4px",
            borderColor: "#00ffff",
            focusBorderColor: "#ffff00",
            textColor: "#ffffff",
            placeholderColor: "rgba(204, 153, 255, 0.5)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "8px",
            borderColor: "#ff00ff",
            hoverShadow: "0 0 15px #ff00ff",
        },
        badge: {
            background: "rgba(255, 255, 0, 0.15)",
            color: "#ffff00",
            borderRadius: "2px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#cc99ff",
            accent: "#00ffff",
            fontFamily: "'Audiowide', cursive",
            fontFamilyMono: "'VT323', monospace",
        },
    },
    crystalcavern: {
        container: {
            background: "rgba(5, 9, 20, 0.5)", // #050914 tabanlı, derin karanlık HUD arkaplanı
            borderRadius: "4px", // Çok yuvarlak hatlar yerine keskin teknolojik köşeler
            borderWidth: "1px",
            borderColor: "rgba(22, 78, 99, 0.6)", // cyan-900/50 ince siber çerçeve
            boxShadow: "0 0 50px rgba(6, 182, 212, 0.15), inset 0 0 20px rgba(6, 182, 212, 0.05)", // Dışa doğru yumuşak neon parlama
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "rgba(6, 182, 212, 0.1)", // İkon arkası transparan neon
            iconColor: "#22d3ee", // cyan-400 parlak ikon
            titleColor: "#f8fafc", // slate-50 tertemiz beyaz okuma
            subtitleColor: "#06b6d4", // cyan-500
        },
        button: {
            primary: {
                background: "rgba(8, 145, 178, 0.15)", // Dolgu yerine transparan cam stili
                color: "#22d3ee", // cyan-400
                borderRadius: "2px", // Askeri/Teknolojik keskin köşe
                hoverBackground: "rgba(8, 145, 178, 0.3)", // Hoverda parlayan reaktör hissi
                // Eğer yapın destekliyorsa buraya eklenebilir: border: "1px solid rgba(6, 182, 212, 0.4)"
            },
            secondary: {
                background: "rgba(15, 23, 42, 0.4)",
                color: "#94a3b8",
                borderRadius: "2px",
            },
        },
        input: {
            background: "rgba(2, 6, 23, 0.6)", // Terminal input derinliği
            borderRadius: "2px",
            borderColor: "rgba(22, 78, 99, 0.6)",
            focusBorderColor: "#22d3ee", // Odaklanınca tam neon parlama
            textColor: "#e2e8f0",
            placeholderColor: "rgba(100, 116, 139, 0.6)",
        },
        card: {
            background: "rgba(15, 23, 42, 0.3)", // Saydam alt-modül paneli
            borderRadius: "4px",
            borderColor: "rgba(22, 78, 99, 0.4)",
            hoverShadow: "0 0 20px rgba(6, 182, 212, 0.15)", // Hoverda matrix ışıması
        },
        badge: {
            background: "rgba(6, 182, 212, 0.1)", // HUD göstergesi arka planı
            color: "#22d3ee", // cyan-400
            borderRadius: "2px",
        },
        text: {
            primary: "#f8fafc",
            secondary: "#94a3b8",
            accent: "#22d3ee", // Ana vurucu neon renk
            fontFamily: "'Chakra Petch', 'Exo 2', sans-serif", // Teknolojik Sans-serif
            fontFamilyMono: "'Share Tech Mono', 'Fira Code', monospace", // Veri/Terminal akışı için
        },
    },
    ecosphere: {
        container: {
            // Ana sayfadaki "organic-glass" CSS sınıfı ile birebir aynı değerler.
            // Arkasındaki yeşil yaprak/güneş parlamalarını flulaştırarak gösterir.
            background: "rgba(255, 255, 255, 0.25)",
            borderRadius: "36px", // Yuvarlak, organik ve yumuşak hatlar
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.6)", // Çiğ damlası gibi parlak ince sınır
            boxShadow: "0 30px 60px -10px rgba(6, 78, 59, 0.1), inset 0 1px 0 rgba(255, 255, 255, 1)",
            backdropBlur: "blur(28px)",
        },
        header: {
            // İkonların arkasındaki tatlı fıstık yeşili gradyan
            iconBackground: "linear-gradient(to bottom right, #dcfce7, #bbf7d0)",
            iconColor: "#166534", // Orman yeşili
            titleColor: "#022c22", // Neredeyse siyah, çok derin yeşil (başlıklar için)
            subtitleColor: "rgba(22, 101, 52, 0.6)", // Soluk yaprak yeşili
        },
        button: {
            primary: {
                // Ana sayfadaki Initiate Growth butonu ile aynı organik yeşil gradyan
                background: "linear-gradient(to right, #166534, #14532d)",
                color: "#ffffff",
                borderRadius: "9999px", // Tam yuvarlak (hap şeklinde)
                hoverBackground: "linear-gradient(to right, #14532d, #064e3b)",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.6)", // Camımsı beyaz
                color: "#166534",
                borderRadius: "9999px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.7)", // Temiz, ferah metin giriş alanları
            borderRadius: "20px",
            borderColor: "rgba(22, 101, 52, 0.15)", // Çok hafif yeşil sınır
            focusBorderColor: "#22c55e", // Odaklanınca canlanan doğa yeşili
            textColor: "#022c22",
            placeholderColor: "rgba(22, 101, 52, 0.4)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.6)", // Alt widget kartları
            borderRadius: "28px", // İç içe geçen yumuşak yuvarlaklar
            borderColor: "rgba(255, 255, 255, 0.8)",
            hoverShadow: "0 20px 40px -10px rgba(6, 78, 59, 0.08)", // Üzerine gelince oluşan derin orman gölgesi
        },
        badge: {
            background: "rgba(22, 101, 52, 0.05)", // Skills etiketleri ile aynı transparanlık
            color: "#166534",
            borderRadius: "9999px",
        },
        text: {
            primary: "#022c22", // Ana okunabilir metinler derin yeşil
            secondary: "rgba(22, 101, 52, 0.7)",
            accent: "#166534",
            // Sayfadaki lüks font ailelerini widget'a geçiriyoruz
            fontFamily: "'DM Sans', sans-serif",
            fontFamilyMono: "'DM Sans', sans-serif", // Temiz ve organik görünüm için sans-serif tercih edildi
        },
    },
    etherealaurora: {
        container: {
            background: "rgba(15, 23, 42, 0.4)",
            borderRadius: "24px",
            borderWidth: "1px",
            borderColor: "rgba(168, 85, 247, 0.3)",
            boxShadow: "0 8px 32px rgba(56, 189, 248, 0.15), inset 0 0 20px rgba(168, 85, 247, 0.05)",
            backdropBlur: "blur(32px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #38bdf8 0%, #a855f7 100%)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#a5f3fc",
        },
        button: {
            primary: {
                background: "linear-gradient(135deg, #38bdf8 0%, #a855f7 100%)",
                color: "#ffffff",
                borderRadius: "16px",
                hoverBackground: "linear-gradient(135deg, #0ea5e9 0%, #9333ea 100%)",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#ffffff",
                borderRadius: "16px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.4)",
            borderRadius: "14px",
            borderColor: "rgba(56, 189, 248, 0.3)",
            focusBorderColor: "#ffffff",
            textColor: "#ffffff",
            placeholderColor: "rgba(165, 243, 252, 0.5)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: "20px",
            borderColor: "rgba(168, 85, 247, 0.2)",
            hoverShadow: "0 8px 30px rgba(56, 189, 248, 0.25)",
        },
        badge: {
            background: "rgba(168, 85, 247, 0.15)",
            color: "#ffffff",
            borderRadius: "8px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#38bdf8",
            accent: "#ffffff",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // AeroVision - Futuristic glass, elevated UI, holographic details
    // ====================================================================
    aerovision: {
        container: {
            background: "rgba(10, 10, 10, 0.3)",
            borderRadius: "24px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.08)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "rgba(147, 197, 253, 0.8)",
        },
        button: {
            primary: {
                background: "#2563eb",
                color: "#ffffff",
                borderRadius: "12px",
                hoverBackground: "#3b82f6",
            },
            secondary: {
                background: "rgba(255, 255, 255, 0.05)",
                color: "#ffffff",
                borderRadius: "12px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "12px",
            borderColor: "rgba(255, 255, 255, 0.1)",
            focusBorderColor: "#3b82f6",
            textColor: "#ffffff",
            placeholderColor: "rgba(255, 255, 255, 0.4)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "16px",
            borderColor: "rgba(255, 255, 255, 0.05)",
            hoverShadow: "0 8px 30px rgba(59, 130, 246, 0.15)",
        },
        badge: {
            background: "rgba(255, 255, 255, 0.05)",
            color: "rgba(147, 197, 253, 0.7)",
            borderRadius: "8px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#a1a1aa",
            accent: "#3b82f6",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // PaperCraft - Textured paper, serif fonts, writer focused
    // ====================================================================
    papercraft: {
        container: {
            background: "#fffaf5",
            borderRadius: "8px",
            borderWidth: "2px",
            borderColor: "#2c1810",
            boxShadow: "10px 10px 0px 0px rgba(44, 24, 16, 0.08)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#2c1810",
            iconColor: "#fdfbf7",
            titleColor: "#2c1810",
            subtitleColor: "#5d4037",
        },
        button: {
            primary: {
                background: "#2c1810",
                color: "#fdfbf7",
                borderRadius: "4px",
                hoverBackground: "#3e2723",
            },
            secondary: {
                background: "#f4ebd0",
                color: "#2c1810",
                borderRadius: "4px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "4px",
            borderColor: "rgba(44, 24, 16, 0.2)",
            focusBorderColor: "#8b4513",
            textColor: "#2c1810",
            placeholderColor: "rgba(44, 24, 16, 0.4)",
        },
        card: {
            background: "#ffffff",
            borderRadius: "8px",
            borderColor: "rgba(44, 24, 16, 0.1)",
            hoverShadow: "4px 4px 0px 0px rgba(44, 24, 16, 0.1)",
        },
        badge: {
            background: "rgba(44, 24, 16, 0.05)",
            color: "#2c1810",
            borderRadius: "9999px",
        },
        text: {
            primary: "#2c1810",
            secondary: "#5d4037",
            accent: "#8b4513",
            fontFamily: "'Crimson Pro', 'Georgia', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // PixelVerse - Voxel art, gaming aesthetic, Minecraft inspired
    // ====================================================================
    pixelverse: {
        container: {
            background: "rgba(0, 0, 0, 0.6)",
            borderRadius: "0px",
            borderWidth: "4px",
            borderColor: "#ffffff",
            boxShadow: "8px 8px 0px 0px rgba(0,0,0,0.5), inset -4px -4px 0px 0px rgba(255,255,255,0.2)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#55efc4",
            iconColor: "#000000",
            titleColor: "#ffeaa7",
            subtitleColor: "#dfe6e9",
        },
        button: {
            primary: {
                background: "#0984e3",
                color: "#ffffff",
                borderRadius: "0px",
                hoverBackground: "#74b9ff",
            },
            secondary: {
                background: "#6c5ce7",
                color: "#ffffff",
                borderRadius: "0px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.5)",
            borderRadius: "0px",
            borderColor: "#ffffff",
            focusBorderColor: "#55efc4",
            textColor: "#ffffff",
            placeholderColor: "rgba(223, 230, 233, 0.5)",
        },
        card: {
            background: "rgba(0, 0, 0, 0.4)",
            borderRadius: "0px",
            borderColor: "#ffffff",
            hoverShadow: "4px 4px 0px 0px rgba(85, 239, 196, 0.5)",
        },
        badge: {
            background: "#d63031",
            color: "#ffffff",
            borderRadius: "0px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#dfe6e9",
            accent: "#55efc4",
            fontFamily: "'VT323', monospace",
            fontFamilyMono: "'Press Start 2P', cursive",
        },
    },
    // ====================================================================
    // EduFlow - Clean, structured, academic focus
    // ====================================================================
    eduflow: {
        container: {
            background: "#ffffff",
            borderRadius: "12px",
            borderWidth: "1px",
            borderColor: "#e2e8f0",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.05)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#eff6ff",
            iconColor: "#2563eb",
            titleColor: "#0f172a",
            subtitleColor: "#64748b",
        },
        button: {
            primary: {
                background: "#2563eb",
                color: "#ffffff",
                borderRadius: "8px",
                hoverBackground: "#1d4ed8",
            },
            secondary: {
                background: "#f1f5f9",
                color: "#334155",
                borderRadius: "8px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "8px",
            borderColor: "#e2e8f0",
            focusBorderColor: "#3b82f6",
            textColor: "#0f172a",
            placeholderColor: "#94a3b8",
        },
        card: {
            background: "#ffffff",
            borderRadius: "12px",
            borderColor: "#f1f5f9",
            hoverShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
        },
        badge: {
            background: "#eff6ff",
            color: "#2563eb",
            borderRadius: "6px",
        },
        text: {
            primary: "#0f172a",
            secondary: "#64748b",
            accent: "#2563eb",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // NeonFlux - Cyberpunk, neon pulsating glows
    // ====================================================================
    neonflux: {
        container: {
            background: "rgba(0, 0, 0, 0.6)",
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "rgba(0, 255, 255, 0.4)",
            boxShadow: "0 0 30px rgba(0, 255, 255, 0.1), inset 0 0 20px rgba(255, 0, 255, 0.05)",
            backdropBlur: "blur(20px)",
        },
        header: {
            iconBackground: "rgba(255, 0, 255, 0.15)",
            iconColor: "#ff00ff",
            titleColor: "#ffffff",
            subtitleColor: "rgba(0, 255, 255, 0.8)",
        },
        button: {
            primary: {
                background: "#00ffff",
                color: "#000000",
                borderRadius: "0px",
                hoverBackground: "#00cccc",
            },
            secondary: {
                background: "rgba(255, 0, 255, 0.1)",
                color: "#ff00ff",
                borderRadius: "0px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.8)",
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 255, 0.3)",
            focusBorderColor: "#ff00ff",
            textColor: "#00ffff",
            placeholderColor: "rgba(0, 255, 255, 0.4)",
        },
        card: {
            background: "rgba(0, 0, 0, 0.5)",
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 255, 0.2)",
            hoverShadow: "0 0 20px rgba(255, 0, 255, 0.2)",
        },
        badge: {
            background: "rgba(255, 0, 255, 0.1)",
            color: "#ff00ff",
            borderRadius: "0px",
        },
        text: {
            primary: "#ffffff",
            secondary: "rgba(0, 255, 255, 0.7)",
            accent: "#ff00ff",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
    // ====================================================================
    // VelvetNoir - Deep luxury, silky textures, gold accents
    // ====================================================================
    velvetnoir: {
        container: {
            background: "linear-gradient(180deg, #0a0a0a 0%, #050505 100%)",
            borderRadius: "4px",
            borderWidth: "1px",
            borderColor: "rgba(212, 175, 55, 0.3)",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.8), inset 0 0 20px rgba(212, 175, 55, 0.05)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#d4af37",
            iconColor: "#000000",
            titleColor: "#fcfcfc",
            subtitleColor: "rgba(212, 175, 55, 0.8)",
        },
        button: {
            primary: {
                background: "#d4af37",
                color: "#000000",
                borderRadius: "2px",
                hoverBackground: "#b5952f",
            },
            secondary: {
                background: "rgba(212, 175, 55, 0.1)",
                color: "#d4af37",
                borderRadius: "2px",
            },
        },
        input: {
            background: "#050505",
            borderRadius: "2px",
            borderColor: "rgba(212, 175, 55, 0.2)",
            focusBorderColor: "#d4af37",
            textColor: "#e5e5e5",
            placeholderColor: "rgba(212, 175, 55, 0.3)",
        },
        card: {
            background: "#0f0f0f",
            borderRadius: "4px",
            borderColor: "rgba(212, 175, 55, 0.1)",
            hoverShadow: "0 10px 30px rgba(212, 175, 55, 0.1)",
        },
        badge: {
            background: "rgba(212, 175, 55, 0.1)",
            color: "#d4af37",
            borderRadius: "0px",
        },
        text: {
            primary: "#fcfcfc",
            secondary: "#777777",
            accent: "#d4af37",
            fontFamily: "'Cormorant Garamond', serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    // ====================================================================
    // TechMatrix - Data grid, terminal aesthetics, tech focused
    // ====================================================================
    techmatrix: {
        container: {
            background: "rgba(0, 15, 0, 0.5)", // #001100 derin terminal arkaplanı
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "rgba(0, 255, 0, 0.3)",
            boxShadow: "0 0 30px rgba(0, 255, 0, 0.15), inset 0 0 15px rgba(0, 255, 0, 0.05)",
            backdropBlur: "blur(12px)",
        },
        header: {
            iconBackground: "rgba(0, 255, 0, 0.1)",
            iconColor: "#00ff00",
            titleColor: "#00ff00",
            subtitleColor: "#00cc00",
        },
        button: {
            primary: {
                background: "#00ff00",
                color: "#000000",
                borderRadius: "0px",
                hoverBackground: "#00cc00",
            },
            secondary: {
                background: "rgba(0, 255, 0, 0.1)",
                color: "#00ff00",
                borderRadius: "0px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.8)",
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 0, 0.3)",
            focusBorderColor: "#00ff00",
            textColor: "#00ff00",
            placeholderColor: "rgba(0, 255, 0, 0.3)",
        },
        card: {
            background: "rgba(0, 17, 0, 0.5)",
            borderRadius: "0px",
            borderColor: "rgba(0, 255, 0, 0.2)",
            hoverShadow: "0 0 15px rgba(0, 255, 0, 0.2)",
        },
        badge: {
            background: "rgba(0, 255, 0, 0.1)",
            color: "#00ff00",
            borderRadius: "0px",
        },
        text: {
            primary: "#00ff00",
            secondary: "#00cc00",
            accent: "#00ff00",
            fontFamily: "'Courier New', Courier, monospace",
            fontFamilyMono: "'Courier New', Courier, monospace",
        },
    },
    // ====================================================================
    // RetroVibe - 80s synthwave, VHS aesthetics
    // ====================================================================
    retrovibe: {
        container: {
            background: "rgba(26, 11, 54, 0.6)", // #1a0b36 derin mor arkaplan
            borderRadius: "12px",
            borderWidth: "2px",
            borderColor: "#ff00ff",
            boxShadow: "0 0 30px rgba(255, 0, 255, 0.2), inset 0 0 20px rgba(0, 255, 255, 0.1)",
            backdropBlur: "blur(16px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #ff00ff 0%, #00ffff 100%)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#00ffff",
        },
        button: {
            primary: {
                background: "#00ffff",
                color: "#000000",
                borderRadius: "8px",
                hoverBackground: "#00cccc",
            },
            secondary: {
                background: "rgba(255, 0, 255, 0.15)",
                color: "#ff00ff",
                borderRadius: "8px",
            },
        },
        input: {
            background: "rgba(45, 27, 105, 0.8)",
            borderRadius: "8px",
            borderColor: "rgba(0, 255, 255, 0.4)",
            focusBorderColor: "#ff00ff",
            textColor: "#ffffff",
            placeholderColor: "rgba(0, 255, 255, 0.4)",
        },
        card: {
            background: "rgba(45, 27, 105, 0.6)",
            borderRadius: "8px",
            borderColor: "rgba(0, 255, 255, 0.3)",
            hoverShadow: "0 0 20px rgba(255, 0, 255, 0.3)",
        },
        badge: {
            background: "rgba(255, 255, 0, 0.15)",
            color: "#ffff00",
            borderRadius: "4px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#00ffff",
            accent: "#ff00ff",
            fontFamily: "'Righteous', cursive",
            fontFamilyMono: "'VT323', monospace",
        },
    },
    // ====================================================================
    // ZenSpace - Minimalist, calm, balanced whitespace
    // ====================================================================
    zenspace: {
        container: {
            background: "rgba(255, 255, 255, 0.8)",
            borderRadius: "16px",
            borderWidth: "1px",
            borderColor: "#e5e5e5",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
            backdropBlur: "blur(16px)",
        },
        header: {
            iconBackground: "#f5f5f5",
            iconColor: "#525252",
            titleColor: "#171717",
            subtitleColor: "#737373",
        },
        button: {
            primary: {
                background: "#171717",
                color: "#ffffff",
                borderRadius: "9999px",
                hoverBackground: "#404040",
            },
            secondary: {
                background: "#f5f5f5",
                color: "#525252",
                borderRadius: "9999px",
            },
        },
        input: {
            background: "#fafafa",
            borderRadius: "12px",
            borderColor: "#e5e5e5",
            focusBorderColor: "#525252",
            textColor: "#171717",
            placeholderColor: "#a3a3a3",
        },
        card: {
            background: "#fafafa",
            borderRadius: "14px",
            borderColor: "#f0f0f0",
            hoverShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
        },
        badge: {
            background: "#f5f5f5",
            color: "#525252",
            borderRadius: "9999px",
        },
        text: {
            primary: "#171717",
            secondary: "#737373",
            accent: "#525252",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    // ====================================================================
    // VantaModern - Deep ink blacks, high-impact kinetic typography
    // ====================================================================
    vantamodern: {
        container: {
            background: "#000000",
            borderRadius: "0px",
            borderWidth: "1px",
            borderColor: "#1a1a1a",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.8)",
            backdropBlur: "none",
        },
        header: {
            iconBackground: "#ffffff",
            iconColor: "#000000",
            titleColor: "#ffffff",
            subtitleColor: "#666666",
        },
        button: {
            primary: {
                background: "#ffffff",
                color: "#000000",
                borderRadius: "0px",
                hoverBackground: "#e0e0e0",
            },
            secondary: {
                background: "#1a1a1a",
                color: "#ffffff",
                borderRadius: "0px",
            },
        },
        input: {
            background: "#0a0a0a",
            borderRadius: "0px",
            borderColor: "#1a1a1a",
            focusBorderColor: "#ffffff",
            textColor: "#ffffff",
            placeholderColor: "#404040",
        },
        card: {
            background: "#0a0a0a",
            borderRadius: "0px",
            borderColor: "#1a1a1a",
            hoverShadow: "0 0 0 1px #ffffff",
        },
        badge: {
            background: "#1a1a1a",
            color: "#ffffff",
            borderRadius: "0px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#666666",
            accent: "#ffffff",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // HyperChrome - Brushed metallic textures, neon accents
    // ====================================================================
    hyperchrome: {
        container: {
            background: "rgba(224, 224, 224, 0.3)",
            borderRadius: "20px",
            borderWidth: "1px",
            borderColor: "rgba(255, 255, 255, 0.5)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.4)",
            backdropBlur: "blur(40px)",
        },
        header: {
            iconBackground: "#00ffcc",
            iconColor: "#171717",
            titleColor: "#171717",
            subtitleColor: "#404040",
        },
        button: {
            primary: {
                background: "#171717",
                color: "#00ffcc",
                borderRadius: "10px",
                hoverBackground: "#333333",
            },
            secondary: {
                background: "rgba(0, 255, 204, 0.1)",
                color: "#171717",
                borderRadius: "10px",
            },
        },
        input: {
            background: "rgba(255, 255, 255, 0.5)",
            borderRadius: "10px",
            borderColor: "rgba(0, 0, 0, 0.1)",
            focusBorderColor: "#00ffcc",
            textColor: "#171717",
            placeholderColor: "rgba(0, 0, 0, 0.3)",
        },
        card: {
            background: "rgba(255, 255, 255, 0.4)",
            borderRadius: "16px",
            borderColor: "rgba(255, 255, 255, 0.5)",
            hoverShadow: "0 8px 25px rgba(0, 255, 204, 0.15)",
        },
        badge: {
            background: "rgba(0, 255, 204, 0.15)",
            color: "#171717",
            borderRadius: "6px",
        },
        text: {
            primary: "#171717",
            secondary: "#404040",
            accent: "#00ffcc",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'SF Mono', monospace",
        },
    },
    // ====================================================================
    // SolarisFlux - Dynamic solar flares, liquid distortions
    // ====================================================================
    solarisflux: {
        container: {
            background: "rgba(10, 10, 10, 0.5)",
            borderRadius: "16px",
            borderWidth: "1px",
            borderColor: "rgba(255, 69, 0, 0.4)",
            boxShadow: "0 0 50px rgba(255, 69, 0, 0.15), inset 0 0 20px rgba(255, 140, 0, 0.1)",
            backdropBlur: "blur(40px)",
        },
        header: {
            iconBackground: "linear-gradient(135deg, #ff4500 0%, #ff8c00 100%)",
            iconColor: "#ffffff",
            titleColor: "#ffffff",
            subtitleColor: "#ff8c00",
        },
        button: {
            primary: {
                background: "linear-gradient(135deg, #ff4500 0%, #ff8c00 100%)",
                color: "#ffffff",
                borderRadius: "10px",
                hoverBackground: "linear-gradient(135deg, #cc3700 0%, #cc7000 100%)",
            },
            secondary: {
                background: "rgba(255, 69, 0, 0.1)",
                color: "#ff8c00",
                borderRadius: "10px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.6)",
            borderRadius: "8px",
            borderColor: "rgba(255, 69, 0, 0.3)",
            focusBorderColor: "#ff4500",
            textColor: "#ffffff",
            placeholderColor: "rgba(255, 140, 0, 0.4)",
        },
        card: {
            background: "rgba(255, 69, 0, 0.05)",
            borderRadius: "12px",
            borderColor: "rgba(255, 69, 0, 0.15)",
            hoverShadow: "0 10px 30px rgba(255, 69, 0, 0.2)",
        },
        badge: {
            background: "rgba(255, 140, 0, 0.15)",
            color: "#ff8c00",
            borderRadius: "6px",
        },
        text: {
            primary: "#ffffff",
            secondary: "#ff8c00",
            accent: "#ff4500",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
    // ====================================================================
    // EtherealMono - Archival paper textures, minimalist 3D depth
    // ====================================================================
    etherealmono: {
        container: {
            background: "rgba(253, 252, 240, 0.8)",
            borderRadius: "12px",
            borderWidth: "1px",
            borderColor: "rgba(229, 229, 229, 0.5)",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.04), inset 0 0 10px rgba(255, 255, 255, 0.5)",
            backdropBlur: "blur(12px)",
        },
        header: {
            iconBackground: "#262626",
            iconColor: "#fdfcf0",
            titleColor: "#262626",
            subtitleColor: "#737373",
        },
        button: {
            primary: {
                background: "#262626",
                color: "#fdfcf0",
                borderRadius: "6px",
                hoverBackground: "#404040",
            },
            secondary: {
                background: "#f5f5f5",
                color: "#262626",
                borderRadius: "6px",
            },
        },
        input: {
            background: "#ffffff",
            borderRadius: "6px",
            borderColor: "#d4d4d4",
            focusBorderColor: "#262626",
            textColor: "#262626",
            placeholderColor: "#a3a3a3",
        },
        card: {
            background: "#ffffff",
            borderRadius: "10px",
            borderColor: "#e5e5e5",
            hoverShadow: "0 6px 16px rgba(0, 0, 0, 0.06)",
        },
        badge: {
            background: "#f5f5f5",
            color: "#262626",
            borderRadius: "4px",
        },
        text: {
            primary: "#262626",
            secondary: "#737373",
            accent: "#262626",
            fontFamily: "'Georgia', serif",
            fontFamilyMono: "'JetBrains Mono', monospace",
        },
    },
    // ====================================================================
    // NeonZenith - Minimalist cyberpunk, pulsating glow borders
    // ====================================================================
    neonzenith: {
        container: {
            background: "rgba(5, 5, 5, 0.6)",
            borderRadius: "8px",
            borderWidth: "1px",
            borderColor: "rgba(255, 0, 255, 0.5)",
            boxShadow: "0 0 40px rgba(0, 255, 255, 0.15), 0 0 20px rgba(255, 0, 255, 0.1)",
            backdropBlur: "blur(24px)",
        },
        header: {
            iconBackground: "rgba(0, 255, 255, 0.15)",
            iconColor: "#00ffff",
            titleColor: "#ffffff",
            subtitleColor: "rgba(255, 0, 255, 0.8)",
        },
        button: {
            primary: {
                background: "rgba(255, 0, 255, 0.15)",
                color: "#ff00ff",
                borderRadius: "4px",
                hoverBackground: "rgba(255, 0, 255, 0.3)",
            },
            secondary: {
                background: "rgba(0, 255, 255, 0.1)",
                color: "#00ffff",
                borderRadius: "4px",
            },
        },
        input: {
            background: "rgba(0, 0, 0, 0.7)",
            borderRadius: "4px",
            borderColor: "rgba(0, 255, 255, 0.3)",
            focusBorderColor: "#ff00ff",
            textColor: "#ffffff",
            placeholderColor: "rgba(0, 255, 255, 0.4)",
        },
        card: {
            background: "rgba(5, 5, 5, 0.6)",
            borderRadius: "6px",
            borderColor: "rgba(255, 0, 255, 0.2)",
            hoverShadow: "0 0 20px rgba(0, 255, 255, 0.2)",
        },
        badge: {
            background: "rgba(0, 255, 255, 0.1)",
            color: "#00ffff",
            borderRadius: "2px",
        },
        text: {
            primary: "#ffffff",
            secondary: "rgba(0, 255, 255, 0.7)",
            accent: "#ff00ff",
            fontFamily: "'Inter', sans-serif",
            fontFamilyMono: "'Fira Code', monospace",
        },
    },
};

