import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "rgba(3, 0, 20, 0.7)",
        borderRadius: "24px",
        borderWidth: "1px",
        borderColor: "rgba(139, 92, 246, 0.3)",
        boxShadow: "0 0 40px rgba(139, 92, 246, 0.2)",
        backdropBlur: "blur(24px)",
    },
    header: {
        iconBackground: "rgba(79, 70, 229, 0.2)",
        iconColor: "#a78bfa",
        titleColor: "#e0e7ff",
        subtitleColor: "#818cf8",
    },
    button: {
        primary: {
            background: "#8b5cf6",
            color: "#ffffff",
            borderRadius: "12px",
            hoverBackground: "#7c3aed",
        },
        secondary: {
            background: "rgba(255, 255, 255, 0.05)",
            color: "#e0e7ff",
            borderRadius: "12px",
        },
    },
    input: {
        background: "rgba(0, 0, 0, 0.4)",
        borderRadius: "12px",
        borderColor: "rgba(139, 92, 246, 0.3)",
        focusBorderColor: "#8b5cf6",
        textColor: "#e0e7ff",
        placeholderColor: "rgba(129, 140, 248, 0.5)",
    },
    card: {
        background: "rgba(255, 255, 255, 0.03)",
        borderRadius: "16px",
        borderColor: "rgba(139, 92, 246, 0.2)",
        hoverShadow: "0 0 20px rgba(139, 92, 246, 0.1)",
    },
    badge: {
        background: "rgba(139, 92, 246, 0.2)",
        color: "#e0e7ff",
        borderRadius: "8px",
    },
    text: {
        primary: "#e0e7ff",
        secondary: "#818cf8",
        accent: "#06b6d4",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontFamilyMono: "'JetBrains Mono', monospace",
    },
};

