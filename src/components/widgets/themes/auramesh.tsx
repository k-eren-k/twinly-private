import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "rgba(10, 10, 10, 0.8)",
        borderRadius: "24px",
        borderWidth: "1px",
        borderColor: "rgba(59, 130, 246, 0.3)",
        boxShadow: "0 8px 32px rgba(59, 130, 246, 0.15)",
        backdropBlur: "blur(16px)",
    },
    header: {
        iconBackground: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
        iconColor: "#ffffff",
        titleColor: "#ffffff",
        subtitleColor: "#94a3b8",
    },
    button: {
        primary: {
            background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
            color: "#ffffff",
            borderRadius: "16px",
            hoverBackground: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
        },
        secondary: {
            background: "rgba(255, 255, 255, 0.1)",
            color: "#ffffff",
            borderRadius: "16px",
        },
    },
    input: {
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "16px",
        borderColor: "rgba(255, 255, 255, 0.1)",
        focusBorderColor: "#3b82f6",
        textColor: "#ffffff",
        placeholderColor: "rgba(255, 255, 255, 0.4)",
    },
    card: {
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "20px",
        borderColor: "rgba(255, 255, 255, 0.1)",
        hoverShadow: "0 8px 24px rgba(59, 130, 246, 0.1)",
    },
    badge: {
        background: "rgba(59, 130, 246, 0.2)",
        color: "#60a5fa",
        borderRadius: "8px",
    },
    text: {
        primary: "#ffffff",
        secondary: "#94a3b8",
        accent: "#3b82f6",
        fontFamily: "'Inter', sans-serif",
        fontFamilyMono: "'Fira Code', monospace",
    },
};

