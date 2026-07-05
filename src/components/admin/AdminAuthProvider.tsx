"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

interface AdminAuthContextType {
    isAuthenticated: boolean;
    isLoading: boolean;
    logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
    isAuthenticated: false,
    isLoading: true,
    logout: async () => { },
});

export function useAdminAuth() {
    return useContext(AdminAuthContext);
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        async function verifyAuth() {
            try {
                const res = await fetch("/api/admin/check");
                const data = await res.json();
                const isAuth = !!data?.authenticated;
                setIsAuthenticated(isAuth);

                if (!isAuth && pathname?.startsWith("/admin")) {
                    router.replace("/admin-login");
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                setIsAuthenticated(false);
                if (pathname?.startsWith("/admin")) {
                    router.replace("/admin-login");
                }
            } finally {
                setIsLoading(false);
            }
        }

        verifyAuth();
    }, [pathname, router]);

    const logout = async () => {
        try {
            await fetch("/api/admin/logout", { method: "POST" });
        } catch (e) {
            console.error("Logout failed:", e);
        }
        setIsAuthenticated(false);
        router.replace("/admin-login");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-950 to-black flex items-center justify-center">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-500 animate-spin"></div>
                    </div>
                    <p className="text-zinc-400 text-sm">Yükleniyor...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <AdminAuthContext.Provider value={{ isAuthenticated, isLoading, logout }}>
            {children}
        </AdminAuthContext.Provider>
    );
}

