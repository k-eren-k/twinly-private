"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

function rgbToHex(rgb: string) {
    const matches = rgb.match(/\d+/g);
    if (!matches || matches.length < 3) return "#050505";
    return `#${matches.slice(0, 3).map((value) => parseInt(value, 10).toString(16).padStart(2, "0")).join("")}`;
}

function updateThemeColorMeta() {
    const meta = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(document.createElement("meta"));
    if (meta && meta.getAttribute) {
        meta.setAttribute("name", "theme-color");
        const body = document.body;
        const color = rgbToHex(getComputedStyle(body).backgroundColor || "#050505");
        meta.setAttribute("content", color);
    }
}

export function ThemeProvider({
    children,
    ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
    React.useEffect(() => {
        updateThemeColorMeta();
        const observer = new MutationObserver(updateThemeColorMeta);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        mediaQuery.addEventListener("change", updateThemeColorMeta);

        return () => {
            observer.disconnect();
            mediaQuery.removeEventListener("change", updateThemeColorMeta);
        };
    }, []);

    return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

