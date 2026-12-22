"use client";

import { useState, useEffect } from "react";
import {
    Music, Calendar, Github, Twitter, Linkedin, MessageCircle, Loader2
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    getIntegrationStatus, disconnectSpotify, disconnectGoogleCalendar,
    disconnectDiscord, disconnectGitHub, disconnectTwitter, disconnectLinkedIn,
} from "@/app/actions/integrations";
import { useSearchParams } from "next/navigation";

import { IntegrationsHeader } from "./_components/IntegrationsHeader";
import { IntegrationCard, Integration } from "./_components/IntegrationCard";
import { SpotifyWidget } from "./_components/SpotifyWidget";
import { StatsWidget } from "./_components/StatsWidget";
import { ApiConfigWidget } from "./_components/ApiConfigWidget";
import { IntegrationSuccessModal } from "./_components/IntegrationSuccessModal";

export default function IntegrationsPage() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState<string | null>(null);
    const [status, setStatus] = useState<any>(null);
    const [fetching, setFetching] = useState(true);
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const [connectedService, setConnectedService] = useState<string | undefined>(undefined);
    const [aiSetupLoading, setAiSetupLoading] = useState(false);
    const [aiSetupStarted, setAiSetupStarted] = useState(false);

    // Fetch integration status
    useEffect(() => {
        const fetchStatus = async () => {
            const result = await getIntegrationStatus();
            if (result.success) setStatus(result.data);
            setFetching(false);
        };
        fetchStatus();
    }, []);

    // Handle OAuth callback
    useEffect(() => {
        const success = searchParams.get("success");
        const error = searchParams.get("error");

        if (success) {
            setConnectedService(success);
            setSuccessModalOpen(true);

            getIntegrationStatus().then(result => {
                if (result.success) setStatus(result.data);
            });
            window.history.replaceState({}, '', '/dashboard/integrations');
        }

        if (error) {
            toast.error(error === "not_configured" ? "Integration not configured." : `Connection error: ${error}`);
            window.history.replaceState({}, '', '/dashboard/integrations');
        }
    }, [searchParams]);

    const handleConnect = (service: string) => {
        setIsLoading(service);
        window.location.href = `/api/integrations/${service}`;
    };


    const handleDisconnect = async (service: string, disconnectFn: () => Promise<any>) => {
        setIsLoading(service);
        const result = await disconnectFn();
        if (result.success) {
            toast.success(t("public.common.success") || "Disconnected successfully");
            const statusResult = await getIntegrationStatus();
            if (statusResult.success) setStatus(statusResult.data);
        } else {
            toast.error(t("public.common.error") || "Failed to disconnect");
        }
        setIsLoading(null);
    };

    const handleStartAiSetup = async () => {
        setAiSetupLoading(true);
        try {
            const response = await fetch("/api/integrations/ai-setup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();
            if (response.ok) {
                setAiSetupStarted(true);
                toast.success(data.message || "AI integration setup started.");
            } else {
                toast.error(data.error || "AI setup could not be started.");
            }
        } catch (error) {
            toast.error(t("public.common.error") || "Failed to start AI setup");
        } finally {
            setAiSetupLoading(false);
        }
    };

    const integrations: Integration[] = [
        {
            id: "spotify",
            name: "Spotify",
            description: t("integrations.spotifyDesc"),
            icon: <Music className="h-6 w-6" style={{ color: "#1DB954" }} />,
            color: "#1DB954",
            connected: status?.spotify?.connected ?? false,
            features: ["Now Playing Widget", "Top Artists"],
            connectUrl: "/api/integrations/spotify",
            onDisconnect: disconnectSpotify,
        },
        {
            id: "github",
            name: "GitHub",
            description: t("integrations.githubDesc"),
            icon: <Github className="h-6 w-6" style={{ color: "#181717" }} />,
            color: "#181717",
            connected: status?.github?.connected ?? false,
            username: status?.github?.username,
            features: ["Contribution Graph", "Pinned Repos"],
            connectUrl: "/api/integrations/github",
            onDisconnect: disconnectGitHub,
        },
        {
            id: "discord",
            name: "Discord",
            description: t("integrations.discordDesc"),
            icon: <MessageCircle className="h-6 w-6" style={{ color: "#5865F2" }} />,
            color: "#5865F2",
            connected: status?.discord?.connected ?? false,
            username: status?.discord?.username,
            features: ["Online Status", "User Badge"],
            connectUrl: "/api/integrations/discord",
            onDisconnect: disconnectDiscord,
        },
        {
            id: "twitter",
            name: "X / Twitter",
            description: t("integrations.twitterDesc"),
            icon: <Twitter className="h-6 w-6" style={{ color: "#000000" }} />,
            color: "#000000",
            connected: status?.twitter?.connected ?? false,
            username: status?.twitter?.username,
            features: ["Latest Tweets", "Follower Count"],
            connectUrl: "/api/integrations/twitter",
            onDisconnect: disconnectTwitter,
        },
        {
            id: "linkedin",
            name: "LinkedIn",
            description: t("integrations.linkedinDesc"),
            icon: <Linkedin className="h-6 w-6" style={{ color: "#0A66C2" }} />,
            color: "#0A66C2",
            connected: status?.linkedin?.connected ?? false,
            features: ["Work Experience", "Education"],
            connectUrl: "/api/integrations/linkedin",
            onDisconnect: disconnectLinkedIn,
        },
        {
            id: "google",
            name: "Google Calendar",
            description: t("integrations.googleDesc"),
            icon: <Calendar className="h-6 w-6" style={{ color: "#4285F4" }} />,
            color: "#4285F4",
            connected: status?.googleCalendar?.connected ?? false,
            features: ["Auto Sync", "Availability"],
            connectUrl: "/api/integrations/google",
            onDisconnect: disconnectGoogleCalendar,
        },
    ];

    const connectedCount = integrations.filter(i => i.connected).length;

    if (fetching) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-zinc-50/50 dark:bg-black">
                <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-20 text-zinc-900 dark:bg-background dark:text-zinc-100">
            {/* Background Texture & Gradients */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[20%] right-[10%] z-0 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />
            <div className="fixed bottom-[10%] left-[10%] z-0 h-[500px] w-[500px] rounded-full bg-fuchsia-500/10 blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

                <IntegrationsHeader connectedCount={connectedCount} />

                <IntegrationSuccessModal
                    isOpen={successModalOpen}
                    onClose={() => setSuccessModalOpen(false)}
                    service={connectedService}
                />

                {/* --- CONTENT GRID --- */}
                <div className="relative">
                    {/* Coming Soon Overlay */}
                    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-[32px] bg-white/40 backdrop-blur-md dark:bg-black/40 border border-zinc-200 dark:border-white/10 shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-500">
                        <div className="w-16 h-16 rounded-full bg-violet-500/10 flex items-center justify-center mb-6">
                            <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
                        </div>
                        <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-2 tracking-tight">
                            {t("integrations.comingSoonTitle")}
                        </h2>
                        <p className="text-zinc-500 dark:text-zinc-400 max-w-md font-medium">
                            {t("integrations.comingSoonDesc")}
                        </p>
                        <div className="mt-8 flex flex-col items-center gap-3">
                            <Button
                                onClick={handleStartAiSetup}
                                disabled={aiSetupLoading || aiSetupStarted}
                                className="rounded-full px-6 py-3 text-sm font-semibold"
                            >
                                {aiSetupLoading ? "AI kurulumu başlatılıyor..." : aiSetupStarted ? "AI kurulum başlatıldı" : "AI ile entegrasyon kurulumu başlat"}
                            </Button>
                            {aiSetupStarted && (
                                <span className="text-sm text-emerald-600 dark:text-emerald-300">
                                    {t("integrations.aiSetupStarted") || "AI setup has been started. We’ll guide the integration process."}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 blur-[2px] pointer-events-none select-none opacity-50">
                        {/* LEFT COLUMN: Main Integrations Grid */}
                        <div className="lg:col-span-8">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {integrations.map((integration, i) => (
                                    <IntegrationCard
                                        key={integration.id}
                                        integration={integration}
                                        isLoading={isLoading === integration.id}
                                        onConnect={() => handleConnect(integration.id)}
                                        onDisconnect={() => handleDisconnect(integration.id, integration.onDisconnect)}
                                        delay={0.2 + i * 0.1}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Sidebar & Widgets */}
                        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8 h-fit">
                            <StatsWidget total={integrations.length} connected={connectedCount} />
                            <SpotifyWidget isConnected={status?.spotify?.connected ?? false} />
                            <ApiConfigWidget />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
