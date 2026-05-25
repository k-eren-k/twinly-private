import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#F2F0EB",
        borderRadius: "0px",
        borderWidth: "1px",
        borderColor: "#1a1a1a",
        boxShadow: "8px 8px 0px 0px #FF3300",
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
};

