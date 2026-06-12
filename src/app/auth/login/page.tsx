"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { Loader2, Sparkles, Command } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { loginUser, verifyEmail, resendVerificationCode } from "@/app/actions/auth";
import { useBranding } from "@/components/BrandingProvider";

export default function LoginPage() {
    return <LoginPageContent />;
}

function LoginPageContent() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showVerification, setShowVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [emailForVerification, setEmailForVerification] = useState("");
    const [show2FA, setShow2FA] = useState(false);
    const [twoFactorCode, setTwoFactorCode] = useState("");
    const [emailFor2FA, setEmailFor2FA] = useState("");
    const [passwordFor2FA, setPasswordFor2FA] = useState("");
    const { t } = useLanguage();
    const branding = useBranding();
    const logoUrl = branding?.logoUrl || "/mobilelogo.png";

    const form = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "", rememberMe: false },
    });

    async function onSubmit(data: LoginInput) {
        setIsLoading(true);
        setError(null);
        try {
            const result = await loginUser(data);

            if (result.success) {
                // If loginUser returns success without 2FA, it means it already called signIn on server
                // But to be safe and consistent with redirects, we can also call signIn here if needed
                // For now, let's assume the Server Action handled it (it would have thrown NEXT_REDIRECT)
                router.push("/dashboard");
                router.refresh();
            } else {
                if (result.error === "EMAIL_NOT_VERIFIED") {
                    setEmailForVerification(data.email);
                    setShowVerification(true);
                } else if (result.error === "2FA_REQUIRED") {
                    setEmailFor2FA(data.email);
                    setPasswordFor2FA(data.password);
                    setShow2FA(true);
                } else {
                    setError(result.error || t("public.auth.somethingWrong"));
                }
            }
        } catch (err: any) {
            // Handle cases where loginUser (Server Action) redirects successfully
            if (err?.message === "NEXT_REDIRECT" || err?.digest?.startsWith("NEXT_REDIRECT")) {
                router.push("/dashboard");
                return;
            }
            console.error("Login onSubmit error:", err);
            setError(t("public.auth.somethingWrong"));
        } finally {
            setIsLoading(false);
        }
    }

    async function handleVerify() {
        if (verificationCode.length !== 6) {
            setError("Lütfen 6 haneli doğrulama kodunu girin.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const result = await verifyEmail(emailForVerification, verificationCode);
            if (result.success) {
                setError(null);
                setError("Başarılı! Artık giriş yapabilirsin.");
                setShowVerification(false);
            } else {
                setError(result.error || "Doğrulama başarısız.");
            }
        } catch (err) {
            setError("Bir hata oluştu. Lütfen tekrar deneyin.");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleResend() {
        setIsLoading(true);
        setError(null);
        try {
            const result = await resendVerificationCode(emailForVerification);
            if (result.success) {
                setError("Yeni kod e-posta adresinize gönderildi.");
            } else {
                setError(result.error || "Kod gönderilemedi.");
            }
        } catch (err) {
            setError("Bir hata oluştu. Lütfen tekrar deneyin.");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleVerify2FA() {
        if (twoFactorCode.length !== 6) {
            setError("Please enter a 6-digit code.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            // Use client-side signIn for the actual login after 2FA check
            const result = await signIn("credentials", {
                email: emailFor2FA,
                password: passwordFor2FA,
                twoFactorCode: twoFactorCode,
                redirect: false
            });

            if (result?.error) {
                if (result.error === "CredentialsSignin") {
                    setError(t("public.auth.invalidCredentials"));
                } else {
                    setError(result.error);
                }
            } else {
                router.push("/dashboard");
                router.refresh();
            }
        } catch (err) {
            console.error("2FA verify error:", err);
            setError("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full flex flex-col lg:grid lg:grid-cols-2 bg-white dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">

            {/* LEFT: FORM SECTION */}
            <div className="relative flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 border-r border-zinc-100 dark:border-zinc-800 bg-white dark:bg-black/50">
                <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
                    <LanguageSelector variant="minimal" />
                    <ThemeToggle />
                </div>
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f1f1f_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

                <div className="relative z-10 w-full max-w-sm mx-auto py-10 space-y-8">
                    <div className="space-y-2 text-center lg:text-left">
                        <Link href="/" className="inline-flex items-center gap-3 mb-6 group">
                            <div className="h-10 w-10 relative flex items-center justify-center">
                                <img
                                    src={logoUrl || "/logo.png"}
                                    className="h-full w-full object-contain filter drop-shadow-sm group-hover:scale-110 transition-transform duration-300"
                                    alt="Logo"
                                />
                            </div>
                            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400">Twinly</span>
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">{t("public.auth.loginTitle")}</h1>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                            {t("public.auth.loginSubtitle")}
                        </p>
                    </div>

                    {showVerification ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center space-y-2">
                                <h2 className="text-xl font-bold">{t("public.auth.verifyEmailTitle")}</h2>
                                <p className="text-sm text-zinc-500">
                                    <b>{emailForVerification}</b> {t("public.auth.verifyEmailSent")}
                                </p>
                            </div>

                            {error && (
                                <div className={`p-3 text-sm rounded-lg border ${error.includes("Başarılı") || error.includes("Yeni kod") ? 'text-emerald-500 bg-emerald-50/10 border-emerald-500/20' : 'text-red-500 bg-red-50/10 border-red-500/20'}`}>
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-center">
                                <Input
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    className="h-14 w-40 text-center text-2xl tracking-[0.5em] font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800"
                                    value={verificationCode}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
                                />
                            </div>

                            <Button
                                onClick={handleVerify}
                                disabled={isLoading || verificationCode.length !== 6}
                                className="w-full h-12 rounded-4xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-lg"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("public.auth.verifyButton")}
                            </Button>

                            <div className="flex flex-col gap-2">
                                <Button
                                    variant="ghost"
                                    onClick={handleResend}
                                    disabled={isLoading}
                                    className="text-xs text-zinc-500"
                                >
                                    {t("public.auth.resendCode")}
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowVerification(false)}
                                    disabled={isLoading}
                                    className="text-xs text-zinc-500"
                                >
                                    {t("public.auth.backToLogin")}
                                </Button>
                            </div>
                        </div>
                    ) : show2FA ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center space-y-2">
                                <h2 className="text-xl font-bold">Two-Factor Authentication</h2>
                                <p className="text-sm text-zinc-500">
                                    {t("public.auth.twoFactorSubtitle") || "Enter the 6-digit code from your authenticator app or email."}
                                </p>
                            </div>

                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-center">
                                <Input
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    className="h-14 w-40 text-center text-2xl tracking-[0.5em] font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800"
                                    value={twoFactorCode}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTwoFactorCode(e.target.value.replace(/[^0-9]/g, ""))}
                                />
                            </div>

                            <Button
                                onClick={handleVerify2FA}
                                disabled={isLoading || twoFactorCode.length !== 6}
                                className="w-full h-12 rounded-4xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-lg"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Sign In"}
                            </Button>

                            <div className="flex flex-col gap-2">
                                <Button
                                    variant="ghost"
                                    onClick={() => setShow2FA(false)}
                                    disabled={isLoading}
                                    className="text-xs text-zinc-500"
                                >
                                    {t("public.auth.backToLogin")}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                {error && (
                                    <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-lg">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }: { field: any }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{t("public.auth.email")}</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder={t("public.auth.emailPlaceholderLogin")}
                                                        className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }: { field: any }) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{t("public.auth.password")}</FormLabel>
                                                    <Link href="/auth/forgot-password" className="text-xs font-semibold text-zinc-900 dark:text-white hover:underline">
                                                        {t("public.auth.forgotPassword")}
                                                    </Link>
                                                </div>
                                                <FormControl>
                                                    <Input
                                                        type="password"
                                                        placeholder={t("public.auth.passwordPlaceholder")}
                                                        className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="rememberMe"
                                        render={({ field }: { field: any }) => (
                                            <FormItem className="flex flex-row items-center space-x-2 space-y-0 py-1">
                                                <FormControl>
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-800 text-indigo-600 focus:ring-indigo-500 bg-zinc-50 dark:bg-zinc-900/50 cursor-pointer"
                                                        checked={field.value}
                                                        onChange={field.onChange}
                                                    />
                                                </FormControl>
                                                <FormLabel className="text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer select-none">
                                                    {t("public.auth.rememberMe") || "Beni Hatırla"}
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-4xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-lg shadow-zinc-900/10 dark:shadow-white/10 transition-all hover:scale-[1.02]">
                                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("public.auth.signIn")}
                                </Button>
                            </form>
                        </Form>
                    )}

                    {!showVerification && !show2FA && (
                        <div className="space-y-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-zinc-100 dark:border-zinc-800" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-white dark:bg-[#050505] px-2 text-zinc-500 font-medium">
                                        {t("public.auth.orContinueWith")}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-12 rounded-4xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 font-bold transition-all"
                                    onClick={async () => {
                                        const { Capacitor } = await import("@capacitor/core");
                                        if (Capacitor.isNativePlatform()) {
                                            const { Browser } = await import("@capacitor/browser");
                                            const origin = window.location.origin;
                                            const loginUrl = `${origin}/api/auth/signin/google?callbackUrl=${encodeURIComponent(origin + "/auth/mobile-success")}`;
                                            await Browser.open({ url: loginUrl });
                                        } else {
                                            signIn("google", { callbackUrl: "/dashboard" });
                                        }
                                    }}
                                >
                                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                                        <path
                                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                            fill="#4285F4"
                                        />
                                        <path
                                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                            fill="#34A853"
                                        />
                                        <path
                                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                            fill="#FBBC05"
                                        />
                                        <path
                                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                            fill="#EA4335"
                                        />
                                    </svg>
                                    Google
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-12 rounded-4xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 font-bold transition-all"
                                    onClick={async () => {
                                        const { Capacitor } = await import("@capacitor/core");
                                        if (Capacitor.isNativePlatform()) {
                                            const { Browser } = await import("@capacitor/browser");
                                            const origin = window.location.origin;
                                            const loginUrl = `${origin}/api/auth/signin/github?callbackUrl=${encodeURIComponent(origin + "/auth/mobile-success")}`;
                                            await Browser.open({ url: loginUrl });
                                        } else {
                                            signIn("github", { callbackUrl: "/dashboard" });
                                        }
                                    }}
                                >
                                    <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                                    </svg>
                                    GitHub
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="text-center text-sm text-zinc-500 dark:text-zinc-400">
                        <span>{t("public.auth.noAccount")} </span>
                        <Link href="/auth/signup" className="font-semibold text-zinc-900 dark:text-white hover:underline underline-offset-4">
                            {t("public.auth.createAccount")}
                        </Link>
                    </div>
                </div>
            </div>

            <div className="hidden lg:flex relative bg-[#050505] overflow-hidden items-center justify-center">
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]" />

                <div className="relative z-10 w-full max-w-lg">
                    <div className="relative rounded-2xl border border-white/10 bg-zinc-900/50 backdrop-blur-xl p-6 shadow-2xl shadow-black/50 transform rotate-[-1deg] hover:rotate-0 transition-transform duration-700">
                        <div className="flex items-center justify-between mb-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-medium text-white">
                                <Command className="w-3 h-3" />
                                <span>{t("public.auth.workspaceBadge")}</span>
                            </div>
                            <div className="flex gap-1">
                                <div className="h-2 w-2 rounded-full bg-zinc-800" />
                                <div className="h-2 w-2 rounded-full bg-zinc-800" />
                                <div className="h-2 w-2 rounded-full bg-zinc-800" />
                            </div>
                        </div>

                        <blockquote className="space-y-6">
                            <p className="text-3xl font-medium leading-tight text-zinc-200">
                                “{t("public.auth.testimonial")}”
                            </p>
                            <footer className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500" />
                                <div>
                                    <div className="font-semibold text-white">Sofia Davis</div>
                                    <div className="text-sm text-zinc-400">Product Designer @ Acme Inc</div>
                                </div>
                            </footer>
                        </blockquote>
                    </div>
                    <div className="absolute -z-10 top-10 -right-10 w-40 h-40 bg-indigo-500/30 rounded-full blur-2xl" />
                    <div className="absolute -z-10 -bottom-5 -left-5 w-40 h-40 bg-purple-500/30 rounded-full blur-2xl" />
                </div>
            </div>
        </div>
    );
}
