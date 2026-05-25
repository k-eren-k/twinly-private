"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import Image from "next/image";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import {
    getIntegrationStatus,
    disconnectGoogleCalendar,
    disconnectDiscord,
    disconnectGitHub,
    disconnectSpotify,
    disconnectLinkedIn,
    disconnectTwitter
} from "@/app/actions/integrations";

export function IntegrationsSettings() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();

    const [integrations, setIntegrations] = useState([
        {
            id: "google-calendar",
            name: "Google Calendar",
            description: "Sync your appointments and availability.",
            icon: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg",
            connected: false,
            isLoading: true,
            isSupported: true,
        },
        {
            id: "notion",
            name: "Notion",
            description: "Import pages directly to your Knowledge Base.",
            icon: "https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png",
            connected: false,
            isLoading: false,
            isSupported: false,
        },
        {
            id: "stripe",
            name: "Stripe",
            description: "Accept payments directly on your profile.",
            icon: "https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg",
            connected: false,
            isLoading: false,
            isSupported: false,
        },
        {
            id: "github",
            name: "GitHub",
            description: "Showcase your open source contributions and repositories.",
            icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
            connected: false,
            isLoading: true,
            isSupported: true,
        },
        {
            id: "discord",
            name: "Discord",
            description: "Connect your community server and display your status.",
            icon: "https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6a49cf127bf92de1e2_icon_clyde_blurple_RGB.png",
            connected: false,
            isLoading: true,
            isSupported: true,
        },
        {
            id: "slack",
            name: "Slack",
            description: "Receive notifications and updates directly in Slack.",
            icon: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Slack_icon_2019.svg",
            connected: false,
            isLoading: false,
            isSupported: false,
        }
    ]);

    // Handle initial state fetch
    useEffect(() => {
        const fetchStatus = async () => {
            const res = await getIntegrationStatus();
            if (res.success && res.data) {
                setIntegrations(prev => prev.map(int => {
                    let connected = false;
                    switch (int.id) {
                        case 'google-calendar': connected = res.data.googleCalendar.connected; break;
                        case 'discord': connected = res.data.discord.connected; break;
                        case 'github': connected = res.data.github.connected; break;
                    }
                    return { ...int, connected, isLoading: false };
                }));
            }
        };
        fetchStatus();
    }, []);

    // Handle OAuth redirects
    useEffect(() => {
        const success = searchParams.get('success');
        const error = searchParams.get('error');

        if (success) {
            toast.success(`Successfully connected ${success}`);
            // Remove from URL to prevent showing toast again on refresh
            window.history.replaceState({}, '', '/dashboard/settings');
        }

        if (error) {
            let msg = "Failed to connect integration";
            if (error === 'not_configured') msg = "Integration is not configured on the server.";
            if (error === 'token_error') msg = "Failed to retrieve access token.";
            if (error.includes('denied')) msg = "Access was denied.";

            toast.error(msg);
            window.history.replaceState({}, '', '/dashboard/settings');
        }
    }, [searchParams]);

    const handleToggle = async (id: string, current: boolean) => {
        const index = integrations.findIndex(int => int.id === id);
        if (index === -1) return;

        const integration = integrations[index];
        if (!integration.isSupported) {
            toast.info("This integration is coming soon!");
            return;
        }

        // Set loading state
        setIntegrations(prev => {
            const newArray = [...prev];
            newArray[index] = { ...newArray[index], isLoading: true };
            return newArray;
        });

        if (!current) {
            // Connect: redirect to the OAuth route
            if (id === 'google-calendar') window.location.href = "/api/integrations/google";
            if (id === 'discord') window.location.href = "/api/integrations/discord";
            if (id === 'github') window.location.href = "/api/integrations/github";
        } else {
            // Disconnect: call server action
            let res: { success: boolean, error?: string } = { success: false, error: "Unknown integration" };
            if (id === 'google-calendar') res = await disconnectGoogleCalendar();
            if (id === 'discord') res = await disconnectDiscord();
            if (id === 'github') res = await disconnectGitHub();

            if (res.success) {
                toast.success(`Disconnected ${integration.name}`);
                setIntegrations(prev => {
                    const newArray = [...prev];
                    newArray[index] = { ...newArray[index], connected: false, isLoading: false };
                    return newArray;
                });
            } else {
                toast.error(res.error || "Failed to disconnect");
                setIntegrations(prev => {
                    const newArray = [...prev];
                    newArray[index] = { ...newArray[index], isLoading: false };
                    return newArray;
                });
            }
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-zinc-100">
                    {t("settings.integrations.title") || "Integrations"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                    {t("settings.integrations.desc") || "Connect Twinly with your favorite tools."}
                </p>
            </div>

            <div className="grid gap-4">
                {integrations.map((integration) => (
                    <div
                        key={integration.id}
                        className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between p-5 rounded-2xl border border-zinc-100 bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/30 transition-all hover:border-zinc-200 dark:hover:border-zinc-700/60"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 flex items-center justify-center bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/50 rounded-xl overflow-hidden shrink-0 shadow-sm">
                                <Image
                                    src={integration.icon}
                                    alt={integration.name}
                                    width={24}
                                    height={24}
                                    className="object-contain"
                                />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900 dark:text-zinc-100">
                                    {integration.id === "google-calendar" ? (t("settings.integrations.googleCalendar.name") || integration.name) :
                                        integration.id === "notion" ? (t("settings.integrations.notion.name") || integration.name) :
                                            integration.id === "stripe" ? (t("settings.integrations.stripe.name") || integration.name) : integration.name}
                                </h4>
                                <p className="text-sm text-gray-500 dark:text-zinc-400">
                                    {integration.id === "google-calendar" ? (t("settings.integrations.googleCalendar.desc") || integration.description) :
                                        integration.id === "notion" ? (t("settings.integrations.notion.desc") || integration.description) :
                                            integration.id === "stripe" ? (t("settings.integrations.stripe.desc") || integration.description) : integration.description}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-500 hidden sm:inline-block">
                                {integration.isLoading
                                    ? (t("public.common.loading") || "Connecting...")
                                    : integration.connected
                                        ? (t("settings.integrations.connected") || "Connected")
                                        : (t("settings.integrations.notConnected") || "Not connected")}
                            </span>
                            <Switch
                                disabled={integration.isLoading}
                                checked={integration.connected}
                                onCheckedChange={() => handleToggle(integration.id, integration.connected)}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="pt-2">
                <Button variant="outline" className="h-11 rounded-xl w-full sm:w-auto border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                    {t("settings.integrations.requestIntegration") || "Request an Integration"}
                </Button>
            </div>
        </div>
    );
}
