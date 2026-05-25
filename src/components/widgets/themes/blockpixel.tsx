import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#ffffff",
        borderRadius: "0px",
        borderWidth: "2px",
        borderColor: "#000000",
        boxShadow: "4px 4px 0px 0px #000000",
        backdropBlur: "none",
    },
    header: {
        iconBackground: "#000000",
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
            background: "#ffffff",
            color: "#000000",
            borderRadius: "0px",
        },
    },
    input: {
        background: "#ffffff",
        borderRadius: "0px",
        borderColor: "#000000",
        focusBorderColor: "#3b82f6",
        textColor: "#000000",
        placeholderColor: "#888888",
    },
    card: {
        background: "#f3f4f6",
        borderRadius: "0px",
        borderColor: "#000000",
        hoverShadow: "2px 2px 0px 0px #000000",
    },
    badge: {
        background: "#000000",
        color: "#ffffff",
        borderRadius: "0px",
    },
    text: {
        primary: "#000000",
        secondary: "#666666",
        accent: "#3b82f6",
        fontFamily: "'Courier New', Courier, monospace",
        fontFamilyMono: "'Courier New', Courier, monospace",
    },
};

