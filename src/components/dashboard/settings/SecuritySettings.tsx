"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { getActiveSessions, revokeSession, revokeAllSessions, changePassword, setup2FA, enable2FA, disable2FA, generateNewRecoveryCodes } from "@/app/actions/settings";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { Loader2, Lock, KeyRound, ShieldCheck, Smartphone, Monitor, QrCode, Copy, CheckCircle2, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

type SecurityFormValues = {
    currentPassword: "";
    newPassword: "";
    confirmPassword: "";
};

type ActiveSession = {
    id: string;
    deviceInfo: { browser?: string; os?: string } | null;
    ipAddress?: string | null;
    location?: string | null;
    userAgent?: string | null;
    lastActivity?: string | null;
    current?: boolean;
};

const formatRelativeTime = (value?: string | null) => {
    if (!value) return "Never";
    const diff = Date.now() - new Date(value).getTime();
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
};

const formatSessionDevice = (session: ActiveSession) => {
    const browser = session.deviceInfo?.browser;
    const os = session.deviceInfo?.os;
    if (browser && os) return `${browser} - ${os}`;
    if (browser) return browser;
    if (session.userAgent) return session.userAgent.split(" ")[0];
    return "Unknown device";
};

const formatSessionLocation = (session: ActiveSession) => session.location ?? session.ipAddress ?? "Unknown location";

export function SecuritySettings({ user }: { user: { twoFactorEnabled: boolean } }) {
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(user.twoFactorEnabled);

    // 2FA Setup State
    const [isSetupOpen, setIsSetupOpen] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState("");
    const [setupKey, setSetupKey] = useState("");
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
    const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);
    const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false);
    const [disableCode, setDisableCode] = useState("");
    const [isDisabling, setIsDisabling] = useState(false);
    const [twoFactorProcessing, setTwoFactorProcessing] = useState(false);

    const [sessions, setSessions] = useState<ActiveSession[]>([]);
    const [isSessionLoading, setIsSessionLoading] = useState(true);
    const [sessionError, setSessionError] = useState<string | null>(null);
    const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null);
    const [isRevokingAll, setIsRevokingAll] = useState(false);
    const mountedRef = useRef(true);

    const refreshSessions = async () => {
        setIsSessionLoading(true);
        setSessionError(null);
        try {
            const activeSessions = await getActiveSessions();
            if (mountedRef.current) {
                setSessions(activeSessions);
            }
        } catch (error) {
            console.error("Failed to load sessions", error);
            if (mountedRef.current) {
                setSessionError("Unable to load active sessions right now.");
            }
        } finally {
            if (mountedRef.current) {
                setIsSessionLoading(false);
            }
        }
    };

    useEffect(() => {
        refreshSessions();
        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        setTwoFactorEnabled(user.twoFactorEnabled);
    }, [user.twoFactorEnabled]);

    const form = useForm<SecurityFormValues>({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        }
    });



    const onSubmit = async (data: SecurityFormValues) => {
        if (data.newPassword !== data.confirmPassword) {
            form.setError("confirmPassword", {
                type: "manual",
                message: t("passwordsDoNotMatch") || "New passwords do not match"
            });
            return;
        }

        if (data.newPassword.length < 8) {
            form.setError("newPassword", {
                type: "manual",
                message: t("passwordTooShort") || "Password must be at least 8 characters long"
            });
            return;
        }

        setIsLoading(true);

        try {
            const res = await changePassword({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword
            });

            if (res.success) {
                toast.success(t("passwordChanged") || "Password changed successfully");
                form.reset();
            } else {
                toast.error(res.error || "Failed to change password");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handle2FAToggle = async (checked: boolean) => {
        if (checked) {
            setTwoFactorProcessing(true);
            try {
                const result = await setup2FA();
                if (result.success && result.qrCodeDataUrl && result.secret) {
                    setQrCodeUrl(result.qrCodeDataUrl);
                    setSetupKey(result.secret);
                    setIsSetupOpen(true);
                    setVerificationCode("");
                    setShowRecoveryCodes(false);
                } else {
                    toast.error(result.error || "Failed to start 2FA setup");
                }
            } catch (error) {
                toast.error("Failed to start 2FA setup");
            } finally {
                setTwoFactorProcessing(false);
            }
        } else {
            setIsDisableDialogOpen(true);
            setDisableCode("");
        }
    };

    const handleDisable2FA = async () => {
        setIsDisabling(true);
        try {
            const result = await disable2FA(disableCode);
            if (result.success) {
                setTwoFactorEnabled(false);
                setIsDisableDialogOpen(false);
                toast.success("Two-factor authentication disabled.");
            } else {
                toast.error(result.error || "Invalid verification code");
            }
        } catch (error) {
            toast.error("Failed to disable 2FA");
        } finally {
            setIsDisabling(false);
        }
    };

    const handleVerify2FA = async () => {
        setIsVerifying(true);
        try {
            const result = await enable2FA(verificationCode);
            if (result.success) {
                setTwoFactorEnabled(true);
                setRecoveryCodes(result.recoveryCodes || []);
                setShowRecoveryCodes(true);
                setIsSetupOpen(false);
                toast.success("Two-factor authentication enabled successfully!");
            } else {
                toast.error(result.error || "Invalid verification code");
            }
        } catch (error) {
            toast.error("Failed to enable 2FA");
        } finally {
            setIsVerifying(false);
        }
    };

    const copySetupKey = async () => {
        if (!setupKey) return;
        if (typeof navigator !== "undefined" && navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(setupKey);
                toast.success("Secret key copied");
            } catch {
                toast.error("Unable to copy secret key");
            }
        } else {
            toast.error("Clipboard unavailable");
        }
    };

    const copyRecoveryCodes = async () => {
        if (!recoveryCodes.length) return;
        if (typeof navigator !== "undefined" && navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(recoveryCodes.join("\n"));
                toast.success("Recovery codes copied");
            } catch {
                toast.error("Unable to copy recovery codes");
            }
        } else {
            toast.error("Clipboard unavailable");
        }
    };

    const handleRegenerateRecoveryCodes = async () => {
        try {
            const result = await generateNewRecoveryCodes();
            if (result.success) {
                setRecoveryCodes(result.recoveryCodes || []);
                setShowRecoveryCodes(true);
                toast.success("Recovery codes regenerated");
            } else {
                toast.error(result.error || "Unable to regenerate recovery codes");
            }
        } catch (error) {
            console.error("Regenerate recovery codes failed", error);
            toast.error("Unable to regenerate recovery codes");
        }
    };

    const handleRevokeSession = async (sessionId: string) => {
        setRevokingSessionId(sessionId);
        try {
            const result = await revokeSession(sessionId);
            if (result.success) {
                toast.success("Session signed out");
                await refreshSessions();
            } else {
                toast.error(result.error || "Failed to sign out session");
            }
        } catch (error) {
            console.error("Failed to revoke session", error);
            toast.error("Failed to sign out session");
        } finally {
            setRevokingSessionId(null);
        }
    };

    const handleRevokeAllSessions = async () => {
        setIsRevokingAll(true);
        try {
            const result = await revokeAllSessions();
            if (result.success) {
                toast.success("All other sessions signed out");
                await refreshSessions();
            } else {
                toast.error((result as any).error || "Failed to sign out sessions");
            }
        } catch (error) {
            console.error("Failed to revoke all sessions", error);
            toast.error("Failed to sign out sessions");
        } finally {
            setIsRevokingAll(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-zinc-100">
                    {t("settings.security.title") || "Update Password"}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">
                    {t("settings.security.desc") || "Ensure your account is using a long, random password to stay secure."}
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-6">
                        <FormField
                            control={form.control}
                            name="currentPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.security.currentPassword") || "Current Password"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                type="password"
                                                className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                placeholder={t("settings.security.currentPasswordPlaceholder") || "Enter current password"}
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.security.newPassword") || "New Password"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <KeyRound className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                type="password"
                                                className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                placeholder={t("settings.security.newPasswordPlaceholder") || "At least 8 characters"}
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.security.confirmPassword") || "Confirm New Password"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <ShieldCheck className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                type="password"
                                                className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                placeholder={t("settings.security.confirmPasswordPlaceholder") || "Confirm your new password"}
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button type="submit" disabled={isLoading} className="rounded-xl px-8 h-11">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t("public.common.save") || "Save Changes"}
                        </Button>
                    </div>
                </form>
            </Form>

            {/* Two Factor Authentication */}
            <div className="pt-8 mt-8 border-t border-zinc-200 dark:border-zinc-800/60">
                <div className="rounded-[2rem] border border-zinc-200 dark:border-zinc-900/60 bg-zinc-50 dark:bg-zinc-950/60 p-6 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{t("settings.security.twoFactorTitle") || "Two-factor authentication"}</h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                {t("settings.security.twoFactorDesc") || "Add an extra layer of protection with an authenticator app."}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
                                {twoFactorEnabled ? "Enabled" : "Disabled"}
                            </span>
                            <Switch
                                checked={twoFactorEnabled}
                                onCheckedChange={handle2FAToggle}
                                disabled={twoFactorProcessing || isVerifying || isDisabling}
                            />
                        </div>
                    </div>

                    <div className="mt-6 space-y-4">
                        {twoFactorEnabled ? (
                            <div className="space-y-4">
                                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 p-5">
                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
                                        Authenticator app
                                    </p>
                                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                                        Google Authenticator, Authy, or any TOTP app.
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setIsSetupOpen(true)}
                                            disabled={twoFactorProcessing || isVerifying}
                                        >
                                            Reconfigure 2FA
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleRegenerateRecoveryCodes}
                                        >
                                            Regenerate recovery codes
                                        </Button>
                                    </div>
                                </div>

                                {showRecoveryCodes && recoveryCodes.length > 0 && (
                                    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 p-4">
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
                                                Recovery codes
                                            </p>
                                            <Button size="sm" variant="ghost" onClick={copyRecoveryCodes} disabled={!recoveryCodes.length}>
                                                <Copy className="w-3 h-3" />
                                                Copy all
                                            </Button>
                                        </div>
                                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono text-zinc-900 dark:text-white">
                                            {recoveryCodes.map((code) => (
                                                <div key={code} className="rounded-xl border border-zinc-200 dark:border-zinc-800/60 bg-zinc-50 dark:bg-zinc-900/50 px-3 py-2">
                                                    {code}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-xs text-zinc-500">
                                    <p>Use a recovery code if you lose access to your authenticator app.</p>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setIsDisableDialogOpen(true)}
                                        disabled={isDisabling}
                                    >
                                        {isDisabling ? "Disabling..." : "Disable 2FA"}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 p-5 text-sm text-zinc-600 dark:text-zinc-400">
                                <p>
                                    {t("settings.security.twoFactorDesc") || "Enable two-factor to require a verification code on every login."}
                                </p>
                                <p className="mt-2">
                                    Scan the QR code with an authenticator app and enter the six-digit code during verification.
                                </p>
                                <Button
                                    className="mt-4"
                                    size="sm"
                                    onClick={() => handle2FAToggle(true)}
                                    disabled={twoFactorProcessing}
                                >
                                    {twoFactorProcessing ? "Generating setup..." : "Enable 2FA"}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Active Sessions - Hidden for now
            <div className="pt-8 mt-8 border-t border-zinc-200 dark:border-zinc-800/60">
                ... (Active Sessions code)
            </div>
            */}

            <Dialog open={isSetupOpen} onOpenChange={(open) => setIsSetupOpen(open)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Set up two-factor authentication</DialogTitle>
                        <DialogDescription>
                            Scan the QR code with your authenticator app and enter the 6-digit code to confirm the setup.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                        {qrCodeUrl ? (
                            <img
                                src={qrCodeUrl}
                                alt="Authenticator QR code"
                                className="mx-auto h-48 w-48 rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 p-4"
                            />
                        ) : (
                            <div className="flex h-48 items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 text-sm text-zinc-500">
                                Preparing QR code...
                            </div>
                        )}
                        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-black/40 p-4">
                            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Manual key</p>
                            <div className="mt-2 flex items-center justify-between">
                                <span className="text-sm font-mono text-zinc-900 dark:text-white">{setupKey || "Waiting for key..."}</span>
                                <Button size="sm" variant="ghost" onClick={copySetupKey} disabled={!setupKey}>
                                    <Copy className="w-3 h-3" /> Copy
                                </Button>
                            </div>
                        </div>
                        <Input
                            maxLength={6}
                            value={verificationCode}
                            onChange={(event) => setVerificationCode(event.target.value.replace(/[^0-9]/g, ""))}
                            placeholder="000000"
                            className="mx-auto flex h-14 w-44 items-center justify-center text-center text-2xl tracking-[0.5em] font-bold"
                        />
                    </div>
                    <DialogFooter className="mt-4">
                        <Button variant="ghost" onClick={() => setIsSetupOpen(false)} disabled={isVerifying}>
                            Cancel
                        </Button>
                        <Button onClick={handleVerify2FA} disabled={isVerifying || verificationCode.length !== 6}>
                            {isVerifying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify & Enable"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isDisableDialogOpen} onOpenChange={setIsDisableDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Disable two-factor authentication</DialogTitle>
                        <DialogDescription>
                            Enter a valid 6-digit code before turning off multi-factor protection.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <Input
                            maxLength={6}
                            value={disableCode}
                            onChange={(event) => setDisableCode(event.target.value.replace(/[^0-9]/g, ""))}
                            placeholder="000000"
                            className="text-center text-2xl tracking-[0.5em]"
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsDisableDialogOpen(false)} disabled={isDisabling}>
                            Cancel
                        </Button>
                        <Button onClick={handleDisable2FA} disabled={isDisabling || disableCode.length !== 6}>
                            {isDisabling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Disable 2FA"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
