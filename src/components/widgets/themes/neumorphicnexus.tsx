import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "#e0e5ec",
        borderRadius: "30px",
        borderWidth: "0px",
        borderColor: "transparent",
        boxShadow: "9px 9px 16px rgb(163,177,198,0.6), -9px -9px 16px rgba(255,255,255, 0.5)",
        backdropBlur: "none",
    },
    header: {
        iconBackground: "#e0e5ec",
        iconColor: "#6366f1",
        titleColor: "#4d5b7c",
        subtitleColor: "#7a8b9a",
    },
    button: {
        primary: {
            background: "#e0e5ec",
            color: "#6366f1",
            borderRadius: "50px",
            hoverBackground: "#d1d9e6",
        },
        secondary: {
            background: "#e0e5ec",
            color: "#4d5b7c",
            borderRadius: "50px",
        },
    },
    input: {
        background: "#e0e5ec",
        borderRadius: "50px",
        borderColor: "transparent",
        focusBorderColor: "transparent",
        textColor: "#4d5b7c",
        placeholderColor: "#a3b1c6",
    },
    card: {
        background: "#e0e5ec",
        borderRadius: "20px",
        borderColor: "transparent",
        hoverShadow: "5px 5px 10px #b8b9be, -5px -5px 10px #ffffff",
    },
    badge: {
        background: "#e0e5ec",
        color: "#6366f1",
        borderRadius: "20px",
    },
    text: {
        primary: "#4d5b7c",
        secondary: "#7a8b9a",
        accent: "#6366f1",
        fontFamily: "'Inter', sans-serif",
        fontFamilyMono: "'SF Mono', monospace",
    },
};

