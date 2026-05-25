import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#0a0a0a",
        borderRadius: "0px",
        borderWidth: "1px",
        borderColor: "#333333",
        boxShadow: "none",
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
        background: "#0a0a0a",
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
};

