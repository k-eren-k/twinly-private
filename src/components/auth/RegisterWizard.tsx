"use client";

import React, { useCallback, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ArrowRight, Check, X, ChevronLeft, User, UserPlus, Sparkles, Command } from "lucide-react";
import debounce from "lodash.debounce";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { signupSchema, type SignupInput } from "@/lib/validations";
import { registerUser, checkUsernameAvailability, verifyEmail } from "@/app/actions/auth";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useBranding } from "@/components/BrandingProvider";

const steps = ["name", "gender", "username", "email", "password", "review"] as const;

export default function RegisterWizard() {
    return <RegisterWizardContent />;
}

function RegisterWizardContent() {
    const router = useRouter();
    const { t } = useLanguage();
    const branding = useBranding();
    const logoUrl = branding?.logoUrl || "/mobilelogo.png";

    // State Management
    const [current, setCurrent] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [requiresVerification, setRequiresVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [registeredEmail, setRegisteredEmail] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [usernameStatus, setUsernameStatus] = useState<{ checking: boolean; available: boolean | null }>({
        checking: false,
        available: null
    });

    const form = useForm<SignupInput>({
        resolver: zodResolver(signupSchema),
        mode: "onChange",
        defaultValues: { name: "", gender: "" as any, email: "", username: "", password: "", confirmPassword: "" },
    });

    // --- Helper Functions ---
    const turkishNames = useMemo(() => [
        "Caner", "Eren", "Samet", "Mert", "Deniz", "Burak", "Kaan", "Arda", "Emre",
        "Zeynep", "Elif", "Defne", "Hira", "Eylül", "Miray", "Zehra", "Azra"
    ], []);

    const generateRandomInfo = useCallback(() => {
        const name = turkishNames[Math.floor(Math.random() * turkishNames.length)] + " " +
            ["Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Öztürk"].sort(() => 0.5 - Math.random())[0];

        const username = name.toLowerCase()
            .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
            .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
            .replace(/\s/g, "") + Math.floor(Math.random() * 999);

        form.setValue("name", name, { shouldValidate: true });
        form.setValue("username", username, { shouldValidate: true });
        checkUsername(username);
    }, [form, turkishNames]);

    const generateEmailSuggestions = (username: string) => {
        if (!username || username.length < 3) return [];
        const cleanUser = username.split('@')[0];
        const domains = ["gmail.com", "outlook.com", "icloud.com"];
        return domains.map(domain => `${cleanUser}@${domain}`);
    };

    const checkUsername = useCallback(
        debounce(async (username: string) => {
            if (username.length < 3) {
                setUsernameStatus({ checking: false, available: null });
                return;
            }
            setUsernameStatus({ checking: true, available: null });
            const result = await checkUsernameAvailability(username);
            setUsernameStatus({ checking: false, available: result.available });
        }, 400),
        []
    );

    // --- Navigation Logic ---
    async function goNext() {
        const step = current;
        let fields: any[] = [];
        if (step === 0) fields = ["name"];
        else if (step === 1) fields = ["gender"];
        else if (step === 2) fields = ["username"];
        else if (step === 3) fields = ["email"];
        else if (step === 4) fields = ["password", "confirmPassword"];

        if (fields.length > 0) {
            const valid = await form.trigger(fields);
            if (!valid) return;

            if (step === 4) {
                const { password, confirmPassword } = form.getValues();
                if (password !== confirmPassword) {
                    form.setError("confirmPassword", { message: t("public.auth.passwordMismatch") || "Passwords do not match" });
                    return;
                }
            }

            if (step === 2 && usernameStatus.available === false) {
                setError(t("public.auth.usernameTaken") || "Username usage error");
                return;
            }
        }

        setError(null);
        if (current < steps.length - 1) setCurrent((c) => c + 1);
    }

    function goBack() {
        if (requiresVerification) {
            setRequiresVerification(false);
            return;
        }
        if (current > 0) setCurrent((c) => c - 1);
    }

    // --- Submission Logic ---
    async function onSubmit(data: SignupInput) {
        if (usernameStatus.available === false) return;
        setIsLoading(true);
        setError(null);
        try {
            const result = await registerUser(data);
            if (result.success) {
                if (result.requiresVerification) {
                    setRegisteredEmail(data.email);
                    setRequiresVerification(true);
                } else {
                    router.push("/auth/login?registered=true");
                }
            } else {
                setError(result.error || t("public.auth.registrationFailed"));
            }
        } catch (err) {
            setError("Unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleVerify() {
        if (verificationCode.length !== 6) return;
        setIsLoading(true);
        setError(null);
        try {
            const result = await verifyEmail(registeredEmail, verificationCode);
            if (result.success) router.push("/auth/login?registered=true");
            else setError(result.error || "Doğrulama başarısız.");
        } catch (err) {
            setError("Hata oluştu.");
        } finally {
            setIsLoading(false);
        }
    }

    const stepIndex = current;

    return (
        <div className="min-h-screen w-full flex flex-col lg:grid lg:grid-cols-2 bg-white dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500/30">

            {/* LEFT: FORM SECTION */}
            <div className="relative flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 border-r border-zinc-100 dark:border-zinc-800 bg-white dark:bg-black/50">

                {/* Top Controls */}
                <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
                    <LanguageSelector variant="minimal" />
                    <ThemeToggle />
                </div>

                {/* Subtle Grid Background */}
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f1f1f_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

                <div className="relative z-10 w-full max-w-sm mx-auto py-10 space-y-6">

                    {/* Header */}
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

                        {!requiresVerification && (
                            <>
                                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white transition-all duration-300">
                                    {t(`public.auth.signupStep${steps[current].charAt(0).toUpperCase() + steps[current].slice(1)}Title`)}
                                </h1>
                                <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                                    {t(`public.auth.signupStep${steps[current].charAt(0).toUpperCase() + steps[current].slice(1)}Subtitle`)}
                                </p>
                            </>
                        )}
                    </div>

                    {/* Content Logic */}
                    {requiresVerification ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center lg:text-left space-y-2">
                                <h2 className="text-xl font-bold">{t("public.auth.verifyEmailTitle")}</h2>
                                <p className="text-sm text-zinc-500">
                                    <b>{registeredEmail}</b> {t("public.auth.verifyEmailSent")}
                                </p>
                            </div>
                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-lg">
                                    {error}
                                </div>
                            )}
                            <div className="flex justify-center lg:justify-start">
                                <Input
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    className="h-14 w-40 text-center text-2xl tracking-[0.5em] font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
                                />
                            </div>
                            <Button
                                onClick={handleVerify}
                                disabled={isLoading || verificationCode.length !== 6}
                                className="w-full h-12 rounded-4xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold shadow-lg"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("public.auth.verifyButton")}
                            </Button>
                            <Button variant="ghost" onClick={goBack} className="w-full text-xs text-zinc-500">
                                <ChevronLeft className="w-3 h-3 mr-1" /> {t("public.auth.editEmail")}
                            </Button>
                        </div>
                    ) : (
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                {current === 0 && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Button
                                                variant="outline"
                                                type="button"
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
                                                variant="outline"
                                                type="button"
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
                                    </div>
                                )}

                                {error && (
                                    <div className="flex items-center gap-2 p-3 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-lg animate-in fade-in zoom-in duration-200">
                                        <X className="w-3.5 h-3.5 shrink-0" />
                                        {error}
                                    </div>
                                )}

                                <div className="min-h-[100px] flex flex-col justify-center">
                                    {/* Step 0: Name */}
                                    {stepIndex === 0 && (
                                        <FormField control={form.control} name="name" render={({ field }) => (
                                            <FormItem className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div className="flex justify-between items-center px-1">
                                                    <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{t("public.auth.fullName")}</FormLabel>
                                                    <button type="button" onClick={generateRandomInfo} className="text-[10px] text-indigo-500 font-semibold flex items-center gap-1 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 px-2 py-0.5 rounded-full transition-colors">
                                                        <Sparkles className="w-3 h-3" /> {t("public.auth.suggestion_random")}
                                                    </button>
                                                </div>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        placeholder="John Doe"
                                                        className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    )}

                                    {/* Step 1: Gender */}
                                    {stepIndex === 1 && (
                                        <FormField control={form.control} name="gender" render={({ field }) => (
                                            <FormItem className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">{t("public.auth.selectGender")}</FormLabel>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {['male', 'female'].map((g) => (
                                                        <button
                                                            key={g}
                                                            type="button"
                                                            onClick={() => field.onChange(g)}
                                                            className={`flex items-center justify-center gap-2 h-14 rounded-2xl border-2 transition-all ${field.value === g
                                                                ? (g === 'male' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-500/10 dark:text-pink-300')
                                                                : 'border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-500'}`}
                                                        >
                                                            {g === 'male' ? <User className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                                                            <span className="font-semibold text-sm capitalize">{t(`public.auth.${g}`)}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    )}

                                    {/* Step 2: Username */}
                                    {stepIndex === 2 && (
                                        <FormField control={form.control} name="username" render={({ field }) => (
                                            <FormItem className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">{t("public.auth.username")}</FormLabel>
                                                <div className="relative">
                                                    <Input
                                                        {...field}
                                                        placeholder="username"
                                                        className={`h-12 rounded-4xl pr-10 bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium ${usernameStatus.available === false ? 'border-red-300 dark:border-red-800' : usernameStatus.available === true ? 'border-emerald-300 dark:border-emerald-800' : ''}`}
                                                        onChange={(e) => { field.onChange(e); checkUsername(e.target.value); }}
                                                    />
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                        {usernameStatus.checking ? <Loader2 className="w-4 h-4 animate-spin text-zinc-400" /> :
                                                            usernameStatus.available === true ? <Check className="w-4 h-4 text-emerald-500" /> :
                                                                usernameStatus.available === false ? <X className="w-4 h-4 text-red-500" /> : null}
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-zinc-400 pl-2 font-mono">twinly.me/<span className="text-zinc-600 dark:text-zinc-300 font-bold">{field.value}</span></p>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    )}

                                    {/* Step 3: Email */}
                                    {stepIndex === 3 && (
                                        <FormField control={form.control} name="email" render={({ field }) => (
                                            <FormItem className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">{t("public.auth.email")}</FormLabel>
                                                <Input
                                                    {...field}
                                                    type="email"
                                                    placeholder="hello@example.com"
                                                    className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                />
                                                {form.getValues().username && !field.value && (
                                                    <div className="flex flex-wrap gap-2 pt-1 pl-1">
                                                        {generateEmailSuggestions(form.getValues().username).map(s => (
                                                            <button key={s} type="button" onClick={() => field.onChange(s)} className="text-[10px] px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/20 hover:scale-105 transition-all">
                                                                {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    )}

                                    {/* Step 4: Password */}
                                    {stepIndex === 4 && (
                                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                            <FormField control={form.control} name="password" render={({ field }) => (
                                                <FormItem className="space-y-2">
                                                    <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">{t("public.auth.password")}</FormLabel>
                                                    <Input type="password" {...field} className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium" />
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                            <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                                                <FormItem className="space-y-2">
                                                    <FormLabel className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">{t("public.auth.confirmPassword")}</FormLabel>
                                                    <Input type="password" {...field} className="h-12 rounded-4xl bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium" />
                                                    <FormMessage />
                                                </FormItem>
                                            )} />
                                        </div>
                                    )}

                                    {/* Step 5: Review */}
                                    {stepIndex === 5 && (
                                        <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 animate-in fade-in zoom-in-95 duration-300">
                                            <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                                                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Özet</h3>
                                                <div className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">{t("public.auth.fullName")}</span>
                                                        <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate block">{form.getValues().name}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">{t("public.auth.gender")}</span>
                                                        <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 capitalize block">{form.getValues().gender}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">{t("public.auth.username")}</span>
                                                    <span className="text-sm font-mono text-indigo-600 dark:text-indigo-400 font-medium block">@{form.getValues().username}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">{t("public.auth.email")}</span>
                                                    <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate block">{form.getValues().email}</span>
                                                </div>
                                            </div>
                                            
                                            <div className="mt-6 flex items-start gap-3 bg-white dark:bg-[#050505] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                                                <input 
                                                    type="checkbox" 
                                                    id="terms" 
                                                    className="mt-1 w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                                                    checked={acceptedTerms}
                                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                                />
                                                <label htmlFor="terms" className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                                    {t("public.auth.acceptTermsPrefix") || "Okudum ve onaylıyorum: "} 
                                                    <Link href="/terms" target="_blank" className="text-indigo-600 font-semibold hover:underline">{t("public.auth.termsLink") || "Hizmet Şartları"}</Link>,{' '}
                                                    <Link href="/privacy" target="_blank" className="text-indigo-600 font-semibold hover:underline">{t("public.auth.privacyLink") || "Gizlilik Politikası"}</Link>,{' '}
                                                    <Link href="/refund" target="_blank" className="text-indigo-600 font-semibold hover:underline">{t("public.auth.refundLink") || "İade ve İptal Politikası"}</Link>{' '}
                                                    {t("public.auth.andCookies") || "ve Çerezler."}
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Controls */}
                                <div className="flex gap-3 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={goBack}
                                        disabled={current === 0}
                                        className="h-12 w-12 rounded-full border-zinc-200 dark:border-zinc-800 bg-white dark:bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900 shrink-0 p-0"
                                    >
                                        <ChevronLeft className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                                    </Button>

                                    <Button
                                        type={current === steps.length - 1 ? "submit" : "button"}
                                        onClick={current === steps.length - 1 ? undefined : goNext}
                                        disabled={isLoading || (current === steps.length - 1 && !acceptedTerms)}
                                        className={`h-12 flex-1 rounded-4xl font-bold shadow-lg transition-all ${current === steps.length - 1
                                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                                            : 'bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 shadow-zinc-900/10 dark:shadow-white/10'}`}
                                    >
                                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                            current === steps.length - 1 ? (t("public.common.finish") || "Tamamla") :
                                                <span className="flex items-center">{t("public.common.next") || "İleri"} <ArrowRight className="w-4 h-4 ml-2" /></span>}
                                    </Button>
                                </div>

                                {/* Progress Bar */}
                                <div className="flex items-center gap-2 justify-center">
                                    {steps.map((_, idx) => (
                                        <div
                                            key={idx}
                                            className={`h-1 rounded-full transition-all duration-300 ${idx <= current ? 'w-6 bg-zinc-900 dark:bg-white' : 'w-2 bg-zinc-200 dark:bg-zinc-800'}`}
                                        />
                                    ))}
                                </div>

                            </form>
                        </Form>
                    )}

                    <div className="text-center text-sm text-zinc-500 dark:text-zinc-400 pt-4">
                        <span>{t("public.auth.hasAccount")} </span>
                        <Link href="/auth/login" className="font-semibold text-zinc-900 dark:text-white hover:underline underline-offset-4">
                            {t("public.auth.signIn")}
                        </Link>
                    </div>

                </div>
            </div>

            {/* RIGHT: VISUAL EXPERIENCE */}
            <div className="hidden lg:flex relative bg-[#050505] overflow-hidden items-center justify-center">
                {/* Ambient Glows */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]" />

                <div className="relative z-10 w-full max-w-lg">
                    <div className="relative rounded-2xl border border-white/10 bg-zinc-900/50 backdrop-blur-xl p-8 shadow-2xl shadow-black/50 transform rotate-[1deg] hover:rotate-0 transition-transform duration-700 group">
                        <div className="flex items-center justify-between mb-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs font-medium text-white">
                                <Sparkles className="w-3 h-3 text-indigo-400" />
                                <span>Join the Community</span>
                            </div>
                            <div className="flex gap-1.5 opacity-50">
                                <div className="h-2.5 w-2.5 rounded-full bg-red-500/20 border border-red-500/50" />
                                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                <div className="h-2.5 w-2.5 rounded-full bg-green-500/20 border border-green-500/50" />
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-3xl font-bold leading-tight text-white">
                                Oluşturmaya <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">bugün başla.</span>
                            </h3>
                            <p className="text-zinc-400 leading-relaxed">
                                Binlerce yaratıcı arasına katıl ve dijital varlığını saniyeler içinde oluştur. Kodlama yok, sadece hayal gücü.
                            </p>

                            <div className="pt-4 flex -space-x-3 overflow-hidden">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="inline-block h-10 w-10 rounded-full ring-2 ring-[#050505] bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500">
                                        <User className="w-5 h-5" />
                                    </div>
                                ))}
                                <div className="inline-block h-10 w-10 rounded-full ring-2 ring-[#050505] bg-zinc-800 flex items-center justify-center text-xs font-medium text-white">
                                    +2k
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute -z-10 top-10 -right-10 w-40 h-40 bg-indigo-500/30 rounded-full blur-2xl group-hover:bg-indigo-500/40 transition-all" />
                    <div className="absolute -z-10 -bottom-5 -left-5 w-40 h-40 bg-purple-500/30 rounded-full blur-2xl group-hover:bg-purple-500/40 transition-all" />
                </div>
            </div>
        </div>
    );
}
