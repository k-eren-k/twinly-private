import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "rgba(255, 255, 255, 0.6)",
        borderRadius: "24px",
        borderWidth: "1px",
        borderColor: "rgba(255, 255, 255, 0.4)",
        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
        backdropBlur: "blur(20px)",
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
};

