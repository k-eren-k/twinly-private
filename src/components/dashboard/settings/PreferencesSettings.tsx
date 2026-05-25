"use client";

import { useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { updatePreferences } from "@/app/actions/settings";
import { Globe, Bell, Mail, Clock, Calendar, Coins, Loader2 } from "lucide-react";
import { User } from "next-auth";

interface PreferencesSettingsProps {
    user: User & { profile?: any };
}

export function PreferencesSettings({ user }: PreferencesSettingsProps) {
    const { t, language, setLanguage } = useLanguage();
    const [loading, setLoading] = useState(false);

    // Initial state from user profile
    const [preferences, setPreferences] = useState({
        currency: user.profile?.currency || "TRY",
        timezone: user.profile?.timezone || "Europe/Istanbul",
        dateFormat: user.profile?.dateFormat || "DD/MM/YYYY",
        systemAlerts: user.profile?.systemAlertsEnabled ?? true,
        marketingEmails: user.profile?.marketingEmailsEnabled ?? false,
    });

    const handleUpdate = async (updates: Partial<typeof preferences>) => {
        const newPrefs = { ...preferences, ...updates };
        setPreferences(newPrefs);
        
        setLoading(true);
        try {
            const res = await updatePreferences({
                currency: newPrefs.currency,
                timezone: newPrefs.timezone,
                dateFormat: newPrefs.dateFormat,
                systemAlertsEnabled: newPrefs.systemAlerts,
                marketingEmailsEnabled: newPrefs.marketingEmails,
            });

            if (res.success) {
                toast.success(t("settings.preferencesUpdated") || "Tercihler güncellendi");
            } else {
                toast.error("Bir hata oluştu");
            }
        } catch (err) {
            toast.error("Bağlantı hatası");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-zinc-100 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-indigo-500" />
                    {t("settings.preferences.title") || "Preferences"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                    {t("settings.preferences.desc") || "Customize your app experience."}
                </p>
            </div>

            <div className="grid gap-8">


                {/* Regional Section */}
                <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800/60">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-100 uppercase tracking-wider">
                        {t("settings.preferences.regionalSettings") || "Regional Settings"}
                    </h4>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Coins className="w-4 h-4 text-zinc-400" />
                                {t("settings.currency") || "Currency"}
                            </Label>
                            <Select 
                                value={preferences.currency} 
                                onValueChange={(v) => handleUpdate({ currency: v })}
                                disabled={loading}
                            >
                                <SelectTrigger className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                                    <SelectValue placeholder="Select Currency" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="TRY">TRY - Turkish Lira</SelectItem>
                                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-zinc-400" />
                                {t("settings.preferences.timezone") || "Timezone"}
                            </Label>
                            <Select 
                                value={preferences.timezone} 
                                onValueChange={(v) => handleUpdate({ timezone: v })}
                                disabled={loading}
                            >
                                <SelectTrigger className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                                    <SelectValue placeholder="Select Timezone" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="Europe/Istanbul">Istanbul (GMT+3)</SelectItem>
                                    <SelectItem value="UTC">UTC / GMT</SelectItem>
                                    <SelectItem value="Europe/London">London (GMT+0)</SelectItem>
                                    <SelectItem value="America/New_York">New York (EST/EDT)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 sm:col-span-2">
                            <Label className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-zinc-400" />
                                {t("settings.preferences.dateFormat") || "Date Format"}
                            </Label>
                            <Select 
                                value={preferences.dateFormat} 
                                onValueChange={(v) => handleUpdate({ dateFormat: v })}
                                disabled={loading}
                            >
                                <SelectTrigger className="w-full sm:w-[240px] h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                                    <SelectValue placeholder="Select Format" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</SelectItem>
                                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</SelectItem>
                                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Notifications Section */}
                <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800/60">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-100 uppercase tracking-wider">
                        {t("settings.preferences.notifications") || "Notifications"}
                    </h4>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 sm:p-5 rounded-2xl border border-zinc-100 bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/30 transition-colors">
                            <div className="space-y-1">
                                <div className="text-sm font-medium flex items-center gap-2 text-gray-900 dark:text-zinc-100">
                                    <Bell className="w-4 h-4 text-indigo-500" />
                                    {t("settings.preferences.systemAlerts") || "System Alerts"}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-zinc-400">
                                    {t("settings.preferences.systemAlertsDesc") || "Receive important notifications and alerts about your account."}
                                </p>
                            </div>
                            <Switch 
                                checked={preferences.systemAlerts} 
                                onCheckedChange={(v) => handleUpdate({ systemAlerts: v })}
                                disabled={loading}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 sm:p-5 rounded-2xl border border-zinc-100 bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/30 transition-colors">
                            <div className="space-y-1">
                                <div className="text-sm font-medium flex items-center gap-2 text-gray-900 dark:text-zinc-100">
                                    <Mail className="w-4 h-4 text-indigo-500" />
                                    {t("settings.preferences.marketingEmails") || "Marketing Emails"}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-zinc-400">
                                    {t("settings.preferences.marketingEmailsDesc") || "Receive product updates, newsletters, and promotions."}
                                </p>
                            </div>
                            <Switch 
                                checked={preferences.marketingEmails} 
                                onCheckedChange={(v) => handleUpdate({ marketingEmails: v })}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {loading && (
                <div className="flex items-center justify-center pt-4">
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                </div>
            )}
        </div>
    );
}
