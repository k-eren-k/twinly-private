"use client";

import { useSearchParams } from "next/navigation";
import { PublicProfile } from "@/components/profile/PublicProfile";
import { Suspense } from "react";
import { TEMPLATES } from "@/lib/themes";

function PreviewContent() {
    const searchParams = useSearchParams();
    const themeId = searchParams.get("theme") || "blockpixel";
    const theme = TEMPLATES.find(t => t.id === themeId) || TEMPLATES[0];

    const mockData = {
        name: "Vortex Architect",
        username: "vortex_preview",
        headline: "Principal Systems Designer & Creative Technologist",
        bio: "Mock data preview for theme testing. This profile showcases how the theme looks with full content, including various widgets and interactive elements. Designed to look premium and professional.",
        avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=1000&auto=format&fit=crop",
        links: [
            { title: "GitHub Repository", url: "https://github.com", icon: "github" },
            { title: "Portfolio Website", url: "https://example.com", icon: "globe" },
            { title: "Twitter / X", url: "https://twitter.com", icon: "twitter" },
            { title: "LinkedIn Profile", url: "https://linkedin.com", icon: "linkedin" }
        ],
        skills: ["TypeScript", "Next.js", "Three.js", "Tailwind CSS", "Neural Networks", "Bento Grid UX"],
        designTemplate: themeId,
        colors: theme.colors,
        forcedMode: null,
        products: [
            {
                id: "p1",
                name: "Neural Interface Kit",
                description: "Complete UI component library for futuristic dashboards.",
                price: 49.99,
                currency: "USD",
                imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=500&auto=format&fit=crop",
                buyUrl: "#",
                isActive: true,
                order: 1
            },
            {
                id: "p2",
                name: "Vortex Engine Pro",
                description: "Advanced real-time rendering engine for browser-based apps.",
                price: 199.00,
                currency: "USD",
                imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=500&auto=format&fit=crop",
                buyUrl: "#",
                isActive: true,
                order: 2
            }
        ],
        parsedWidgetSettings: {
            liveViewers: { enabled: true },
            products: { enabled: true, layout: 'grid' },
            tipJar: {
                enabled: true,
                methods: [{ type: 'stripe', url: 'https://stripe.com' }],
                amounts: [10, 25, 50],
                customAmount: true
            },
            spotify: { enabled: true, showNowPlaying: true },
            youtube: { enabled: true, videoId: 'dQw4w9WgXcQ' },
            instagram: { enabled: true, username: 'vortex' },
            tiktok: { enabled: true, username: 'vortex', videos: [] },
            podcast: { enabled: true, feedUrl: 'https://anchor.fm/s/e7f9a8/podcast/rss', platform: 'spotify' },
            qrCode: { enabled: true, showOnProfile: true, foregroundColor: '#000000', backgroundColor: '#ffffff' },
            pdfPortfolio: {
                enabled: true,
                files: [{ name: "Design_System.pdf", url: "#" }]
            }
        },
        knowledgeBlocks: [
            { id: "k1", question: "What is Vortex Engine?", answer: "Vortex is a next-generation real-time engine for the modern web." },
            { id: "k2", question: "How to integrate?", answer: "Simply use our SDK or connect via our public API." },
            { id: "k3", question: "Is it free?", answer: "We have a zesty free tier and premium options for power users." }
        ]
    };

    return <PublicProfile profile={mockData as any} />;
}

export default function AdminPreviewPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center text-white font-mono">Loading Neural Preview...</div>}>
            <PreviewContent />
        </Suspense>
    );
}
