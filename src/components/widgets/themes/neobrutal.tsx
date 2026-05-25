import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#facc15",
        borderRadius: "8px",
        borderWidth: "3px",
        borderColor: "#000000",
        boxShadow: "6px 6px 0px 0px #000000",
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
};

