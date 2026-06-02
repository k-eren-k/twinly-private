"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock, CheckCircle2, Command, ArrowRight, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completePasswordReset } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useBranding } from "@/components/BrandingProvider";

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#050505]">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}

function ResetPasswordContent() {
    // 1. Hooks & State
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const { t } = useLanguage();
    const branding = useBranding();
    const logoUrl = branding?.logoUrl || "/mobilelogo.png";

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // 2. Initial Token Validation
    useEffect(() => {
        if (!token) {
            setStatus({ type: 'error', text: t("public.auth.invalidToken") });
        }
    }, [token, t]);

    // 3. Handlers
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!token || !password || password !== confirmPassword) return;

        setIsLoading(true);
        setStatus(null);

        try {
            const result = await completePasswordReset(token, password);
            if (result.success) {
                setStatus({ type: 'success', text: t("public.auth.passwordResetSuccess") });
                // Redirect logic is handled in the UI via button, or auto-redirect below:
                setTimeout(() => router.push("/auth/login"), 3000);
            } else {
                setStatus({ type: 'error', text: result.error || t("public.auth.passwordResetFailed") });
            }
        } catch (err) {
            setStatus({ type: 'error', text: t("public.auth.somethingWrong") });
        } finally {
            setIsLoading(false);
        }
    }

    const isSuccess = status?.type === 'success';

    // 4. Render
    return (
        <div className="min-h-screen w-full lg:grid lg:grid-cols-2 bg-white dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">

            {/* --- LEFT: FORM SECTION --- */}
            <div className="relative flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 border-r border-zinc-100 dark:border-zinc-800 bg-white dark:bg-black/50">

                {/* Top Controls */}
                <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
                    <LanguageSelector variant="minimal" />
                    <ThemeToggle />
                </div>

                {/* Background Textures */}
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f1f1f_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

                <div className="relative z-10 w-full max-w-sm mx-auto py-10 space-y-8">

                    {/* Header */}
                    {!isSuccess && (
                        <div className="space-y-2 text-center lg:text-left">
                            <Link href="/" className="inline-flex items-center gap-3 mb-6 group">
                                <div className="h-10 w-10 relative flex items-center justify-center">
                                    <img
                                        src={logoUrl}
                                        className="h-full w-full object-contain filter drop-shadow-sm group-hover:scale-110 transition-transform duration-300"
                                        alt="Logo"
                                    />
                                </div>
                                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400">
                                    Twinly
                                </span>
                            </Link>
                            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                                {t("public.auth.resetPasswordTitle")}
                            </h1>
                            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                                {t("public.auth.resetPasswordSubtitle")}
                            </p>
                        </div>
                    )}

                    {/* Content Area */}
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

                        {/* Status Messages */}
                        {status && !isSuccess && (
                            <div className="mb-6 p-4 rounded-xl text-sm border flex items-center gap-3 bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400 animate-in shake duration-500">
                                {status.text}
                            </div>
                        )}

                        {isSuccess ? (
                            // --- Success State ---
                            <div className="text-center space-y-6 pt-4">
                                <div className="mx-auto w-20 h-20 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center ring-8 ring-emerald-50 dark:ring-emerald-900/10 animate-bounce-slow">
                                    <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-500" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">
                                        {t("public.auth.allSet")}
                                    </h3>
                                    <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                        {status?.text}
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    className="w-full h-12 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-xl shadow-zinc-500/10 dark:shadow-white/5 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    <Link href="/auth/login">
                                        {t("public.auth.continueToLogin")} <ArrowRight className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            // --- Form State ---
                            token ? (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                                                {t("public.auth.newPassword")}
                                            </Label>
                                            <div className="relative group">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    type="password"
                                                    required
                                                    placeholder="••••••••"
                                                    className="h-12 pl-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">
                                                {t("public.auth.confirmNewPassword")}
                                            </Label>
                                            <div className="relative group">
                                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    type="password"
                                                    required
                                                    placeholder="••••••••"
                                                    className="h-12 pl-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isLoading || !password || password !== confirmPassword}
                                        className="w-full h-12 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-xl shadow-zinc-900/10 dark:shadow-white/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("public.auth.updatePassword")}
                                    </Button>
                                </form>
                            ) : (
                                // --- No Token State ---
                                <div className="text-center space-y-6">
                                    <div className="p-8 bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border border-zinc-100 dark:border-zinc-800 backdrop-blur-sm">
                                        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                            {t("public.auth.tokenMissingDesc")}
                                        </p>
                                    </div>
                                    <Button asChild className="w-full h-12 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                                        <Link href="/auth/login">{t("public.auth.backToLogin")}</Link>
                                    </Button>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* --- RIGHT: VISUAL EXPERIENCE --- */}
            <div className="hidden lg:flex relative bg-[#050505] overflow-hidden items-center justify-center">
                {/* Ambient Glows - Distinct color palette for Security (Teal/Blue) */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px]" />

                <div className="relative z-10 w-full max-w-lg">
                    <div className="relative rounded-2xl border border-white/10 bg-zinc-900/50 backdrop-blur-xl p-8 shadow-2xl shadow-black/50 transform rotate-[1deg] hover:rotate-0 transition-transform duration-700">
                        <div className="flex items-center justify-between mb-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-medium text-white">
                                <Command className="w-3 h-3 text-indigo-400" />
                                <span>{t("public.auth.secureAccess")}</span>
                            </div>
                            <div className="flex gap-1.5 focus-within:ring-2 ring-indigo-500/20">
                                <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                                <div className="h-2.5 w-2.5 rounded-full bg-zinc-800" />
                                <div className="h-2.5 w-2.5 rounded-full bg-zinc-800" />
                            </div>
                        </div>

                        <blockquote className="space-y-6">
                            <p className="text-3xl font-medium leading-tight text-zinc-200">
                                &ldquo;{t("public.auth.resetQuote")}&rdquo;
                            </p>
                            <footer className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                    <Command className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <div className="font-bold text-white uppercase tracking-wider text-xs">{t("public.auth.workspaceBadge")} Support</div>
                                    <div className="text-sm text-zinc-400">{t("public.auth.automatedProtection")}</div>
                                </div>
                            </footer>
                        </blockquote>
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute -z-10 top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-[80px]" />
                    <div className="absolute -z-10 -bottom-5 -left-5 w-40 h-40 bg-blue-500/20 rounded-full blur-[80px]" />
                </div>
            </div>

        </div>
    );
}
