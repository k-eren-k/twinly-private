"use client";

import { createContext, useContext } from "react";
import type { BrandingSettings } from "@/lib/branding";

const BrandingContext = createContext<BrandingSettings | null>(null);

export function BrandingProvider({
    children,
    settings
}: {
    children: React.ReactNode;
    settings: BrandingSettings;
}) {
    return (
        <BrandingContext.Provider value={settings}>
            {children}
        </BrandingContext.Provider>
    );
}

export function useBranding() {
    const context = useContext(BrandingContext);
    if (!context) {
        throw new Error("useBranding must be used within a BrandingProvider");
    }
    return context;
}
