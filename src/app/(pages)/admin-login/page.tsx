"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminLogin } from "@/app/actions/admin-auth";
import { toast } from "sonner";

export default function AdminLoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const result = await adminLogin(username, password);

        if (result.success) {
            toast.success("Welcome back");
            router.push("/admin");
        } else {
            toast.error(result.error || "Invalid credentials");
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <div className="w-10 h-10 bg-lime rounded-[10px] flex items-center justify-center">
                        <span className="text-[#0B0B0C] font-bold text-lg font-heading">F</span>
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-xl font-semibold text-foreground text-center mb-2 font-heading">
                    Sign in to Admin
                </h1>
                <p className="text-sm text-muted-foreground text-center mb-8">
                    Enter your credentials to continue
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs text-muted-foreground mb-1.5">
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full h-10 px-3 bg-card border border-border rounded-[10px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-lime transition-colors"
                            placeholder="admin"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-muted-foreground mb-1.5">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full h-10 px-3 bg-card border border-border rounded-[10px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-lime transition-colors"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-10 bg-lime-400 text-[#0B0B0C] text-sm font-medium rounded-[10px] hover:bg-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                    >
                        {loading ? (
                            <div className="w-4 h-4 border-2 border-[#0B0B0C]/20 border-t-[#0B0B0C] rounded-full animate-spin"></div>
                        ) : (
                            "Continue"
                        )}
                    </button>
                </form>

                {/* Footer */}
                <p className="text-xs text-muted-foreground text-center mt-8">
                    Protected area. Authorized access only.
                </p>
            </div>
        </div>
    );
}

