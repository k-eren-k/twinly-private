"use client";

import Link from "next/link";
import { useState } from "react";
import {
    Twitter,
    Github,
    Linkedin,
    Instagram,
    Send,
    Layers,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Shadcn UI Input varsa
// Yoksa aşağıda standart HTML input kullanıldı.
import { useLanguage } from "@/components/LanguageProvider";
import { useBranding } from "@/components/BrandingProvider";

const footerLinks = [
    {
        title: "Product",
        links: [
            { label: "Features", href: "/features" },
            { label: "Pricing", href: "/pricing" },
            { label: "Theme Builder", href: "/theme-builder" },
            { label: "Changelog", href: "/changelog" },
        ]
    },
    {
        title: "Company",
        links: [
            { label: "About", href: "/about" },
            { label: "Blog", href: "/blog" },
            { label: "Careers", href: "/careers" },
        ]
    },
    {
        title: "Resources",
        links: [
            { label: "Documentation", href: "/docs" },
            { label: "API Reference", href: "/docs/api" },
            { label: "Community", href: "/community" },
            { label: "Help Center", href: "/help" },
            { label: "Status", href: "/status" },
        ]
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy", href: "/privacy" },
            { label: "Terms", href: "/terms" },
            { label: "Refund", href: "/refund" },
            { label: "Security", href: "/security" },
            { label: "Cookies", href: "/cookies" },
        ]
    }
];

const socialLinks = [
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Github, href: "#", label: "GitHub" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Instagram, href: "#", label: "Instagram" },
];

export function Footer() {
    const [email, setEmail] = useState("");
    const { t } = useLanguage();
    const { logoUrl } = useBranding();

    return (
        <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 pt-20 pb-10 font-sans">
            <div className="container mx-auto px-6 max-w-7xl">

                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-16">
                    {/* Brand Section - WIDER (4 columns) */}
                    <div className="md:col-span-4 flex flex-col items-start gap-6">
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl group-hover:scale-105 transition-transform overflow-hidden">
                                <img 
                                    src={logoUrl || "/logo.png"} 
                                    alt="Twinly Logo" 
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                                Twinly
                            </span>
                        </Link>

                        <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-sm max-w-sm">
                            {t("public.footer.tagline") || "Create your AI Digital Twin in minutes. Scale your personal brand, engage your audience 24/7, and never miss an opportunity."}
                        </p>

                        {/* Newsletter Input - Modern */}
                        <div className="w-full max-w-sm mt-2">
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-2 uppercase tracking-wide">
                                {t("public.footer.newsletterTitle") || "Subscribe to our newsletter"}
                            </h4>
                            <div className="flex gap-2 relative">
                                <input
                                    type="email"
                                    placeholder={t("public.footer.newsletterPlaceholder") || "Enter your email"}
                                    className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all placeholder:text-zinc-400 dark:text-white"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <button className="absolute right-1.5 top-1.5 p-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg hover:opacity-90 transition-opacity">
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-2">
                            {socialLinks.map((social) => {
                                const Icon = social.icon;
                                return (
                                    <Link
                                        key={social.label}
                                        href={social.href}
                                        className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                                        aria-label={social.label}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Links Section - (8 columns grid) */}
                    <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
                        {footerLinks.map((column) => (
                            <div key={column.title} className="flex flex-col gap-4">
                                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                                    {t(`public.footer.columns.${column.title.toLowerCase()}`) || column.title}
                                </h3>
                                <div className="flex flex-col gap-3">
                                    {column.links.map((link) => (
                                        <Link
                                            key={link.label}
                                            href={link.href}
                                            className="text-zinc-500 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 text-sm transition-colors w-fit"
                                        >
                                            {t(`public.footer.links.${link.label.replaceAll(" ", "")}`) || link.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-zinc-400 dark:text-zinc-500 order-2 md:order-1">
                        © {new Date().getFullYear()} Twinly. {t("public.footer.rights") || "All rights reserved."}
                    </p>

                    <div className="flex items-center gap-6 order-1 md:order-2">
                        <div className="flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            {t("public.footer.systemStatus") || "All systems normal"}
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
