"use client";

import React, { createContext, useContext, useMemo } from "react";
import { getWidgetTheme } from "@/lib/widget-themes/analyzer";
import type { WidgetThemeConfig } from "@/lib/widget-themes/types";

const WidgetThemeContext = createContext<WidgetThemeConfig | null>(null);

export function WidgetThemeProvider({
    children,
    themeName
}: {
    children: React.ReactNode;
    themeName: string;
}) {
    const theme = useMemo(() => getWidgetTheme(themeName), [themeName]);

    return (
        <WidgetThemeContext.Provider value={theme}>
            {children}
        </WidgetThemeContext.Provider>
    );
}

export function useWidgetTheme() {
    const context = useContext(WidgetThemeContext);
    if (!context) {
        // Fallback to default theme if no provider is found
        return getWidgetTheme("minimalglass");
    }
    return context;
}
