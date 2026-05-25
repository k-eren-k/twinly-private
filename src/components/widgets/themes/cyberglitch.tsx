import { WidgetThemeConfig } from "@/lib/widget-themes/types";

export const themeConfig: WidgetThemeConfig = {
    container: {
        background: "rgba(10, 10, 10, 0.9)",
        borderRadius: "4px",
        borderWidth: "1px",
        borderColor: "#00ff9f",
        boxShadow: "0 0 20px rgba(0, 255, 159, 0.2)",
        backdropBlur: "blur(10px)",
    },
    header: {
        iconBackground: "rgba(0, 255, 159, 0.2)",
        iconColor: "#00ff9f",
        titleColor: "#00ff9f",
        subtitleColor: "#008855",
    },
    button: {
        primary: {
            background: "rgba(0, 255, 159, 0.1)",
            color: "#00ff9f",
            borderRadius: "0px",
            hoverBackground: "rgba(0, 255, 159, 0.2)",
        },
        secondary: {
            background: "transparent",
            color: "#ff00ff",
            borderRadius: "0px",
        },
    },
    input: {
        background: "rgba(0, 0, 0, 0.5)",
        borderRadius: "0px",
        borderColor: "#00ff9f",
        focusBorderColor: "#ff00ff",
        textColor: "#00ff9f",
        placeholderColor: "rgba(0, 255, 159, 0.5)",
    },
    card: {
        background: "rgba(17, 17, 17, 0.8)",
        borderRadius: "2px",
        borderColor: "#00ff9f",
        hoverShadow: "0 0 15px rgba(0, 255, 159, 0.3)",
    },
    badge: {
        background: "rgba(0, 255, 159, 0.1)",
        color: "#00ff9f",
        borderRadius: "0px",
    },
    text: {
        primary: "#00ff9f",
        secondary: "#008855",
        accent: "#ff00ff",
        fontFamily: "'Orbitron', sans-serif",
        fontFamilyMono: "'Fira Code', monospace",
    },
};

