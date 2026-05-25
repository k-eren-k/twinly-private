"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { WidgetThemeProvider } from "./ThemeProvider";
import {
    LiveViewerCount,
    ProductShowcase,
    TipJar,
    YouTubeEmbed,
    InstagramFeed,
    TikTokCarousel,
    PodcastPlayer,
    QRCodeGenerator,
    PDFPortfolio
} from "./index";
import type { WidgetSettings, Product } from "@/lib/widget-types";
import { useState, useEffect } from "react";

const QRCodeWidget = ({ username, foregroundColor, backgroundColor }: any) => {
    const [url, setUrl] = useState(`/${username}`);
    useEffect(() => {
        setUrl(window.location.href);
    }, []);
    return (
        <QRCodeGenerator
            url={url}
            foregroundColor={foregroundColor}
            backgroundColor={backgroundColor}
        />
    );
};

interface WidgetRendererProps {
    settings: WidgetSettings & { widgetOrder?: string[] };
    products: Product[];
    username: string;
    layout?: "stack" | "grid";
    className?: string;
    spacing?: "sm" | "md" | "lg";
    themeName?: string;
}

export function WidgetRenderer({
    settings,
    products,
    username,
    layout = "stack",
    className,
    spacing = "md",
    themeName = "minimalglass"
}: WidgetRendererProps) {
    if (!settings) return null;

    const spacingMap = {
        sm: "gap-4",
        md: "gap-8",
        lg: "gap-12"
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    const defaultOrder = [
        "liveViewers",
        "youtube",
        "instagram",
        "tiktok",
        "podcast",
        "products",
        "tipJar",
        "qrCode",
        "pdfPortfolio"
    ];

    const currentOrder = settings.widgetOrder && settings.widgetOrder.length > 0
        ? settings.widgetOrder
        : defaultOrder;

    const getWidgetSpan = (key: string) => {
        // Geniş olması gereken widget'lar
        const wideWidgets = ["youtube", "instagram", "tiktok", "podcast", "products", "pdfPortfolio"];
        return wideWidgets.includes(key) ? "md:col-span-2" : "md:col-span-1";
    };

    const renderWidget = (key: string) => {
        const spanClass = layout === "grid" ? getWidgetSpan(key) : "";

        switch (key) {
            case "liveViewers":
                if (!settings.liveViewers?.enabled) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={cn("flex justify-center md:justify-start", spanClass)}>
                        <LiveViewerCount username={username} />
                    </motion.div>
                );

            case "youtube":
                if (!settings.youtube?.enabled || !settings.youtube.videoId) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <YouTubeEmbed videoId={settings.youtube.videoId} />
                    </motion.div>
                );

            case "instagram":
                if (!settings.instagram?.enabled || !settings.instagram.username) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <InstagramFeed username={settings.instagram.username} />
                    </motion.div>
                );

            case "tiktok":
                if (!settings.tiktok?.enabled || !settings.tiktok.username) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <TikTokCarousel username={settings.tiktok.username} />
                    </motion.div>
                );

            case "podcast":
                if (!settings.podcast?.enabled || !settings.podcast.feedUrl) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <PodcastPlayer feedUrl={settings.podcast.feedUrl} platform={settings.podcast.platform} />
                    </motion.div>
                );

            case "products":
                if (!settings.products?.enabled || !products || products.length === 0) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <ProductShowcase products={products} layout={settings.products.layout} />
                    </motion.div>
                );

            case "tipJar":
                if (!settings.tipJar?.enabled || !settings.tipJar.methods?.length) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <TipJar
                            methods={settings.tipJar.methods}
                            amounts={settings.tipJar.amounts}
                            customAmount={settings.tipJar.customAmount}
                        />
                    </motion.div>
                );

            case "qrCode":
                if (!settings.qrCode?.enabled || !settings.qrCode.showOnProfile) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <QRCodeWidget
                            username={username}
                            foregroundColor={settings.qrCode.foregroundColor}
                            backgroundColor={settings.qrCode.backgroundColor}
                        />
                    </motion.div>
                );

            case "pdfPortfolio":
                if (!settings.pdfPortfolio?.enabled || !settings.pdfPortfolio.files?.length) return null;
                return (
                    <motion.div key={key} variants={itemVariants} className={spanClass}>
                        <PDFPortfolio files={settings.pdfPortfolio.files} />
                    </motion.div>
                );

            default:
                return null;
        }
    };

    return (
        <WidgetThemeProvider themeName={themeName}>
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className={cn(
                    "w-full",
                    layout === "grid" ? "grid grid-cols-1 md:grid-cols-2" : "flex flex-col",
                    spacingMap[spacing],
                    className
                )}
            >
                {currentOrder.map((key) => renderWidget(key))}
            </motion.div>
        </WidgetThemeProvider>
    );
}
