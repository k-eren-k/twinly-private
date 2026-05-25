import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#ffffff",
        borderRadius: "0px",
        borderWidth: "1px",
        borderColor: "#e5e5e5",
        boxShadow: "none",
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
};

