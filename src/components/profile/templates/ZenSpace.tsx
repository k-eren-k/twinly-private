"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import {
    MessageSquare, X, Circle, Wind, Sun,
    Coffee, Feather, Search, MoveRight
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { BookingModal } from "@/components/booking/BookingModal";
import { Branding } from "@/components/profile/Branding";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { WidgetThemeProvider } from "@/components/widgets/ThemeProvider";
import type { ProfileData } from "../PublicProfile";

export function ZenSpace({ profile }: { profile: ProfileData }) {
    const [showBooking, setShowBooking] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    return (
        <SessionProvider>
            <style dangerouslySetInnerHTML={{
                __html: `
                /* ─────────────────────────────────────────────────
                   SAYFA LAYOUT — Mobil scroll sorunu düzeltmesi
                   h-screen + overflow-hidden yerine min-h kullanıldı
                ───────────────────────────────────────────────── */
                .zen-shell {
                    display: flex;
                    flex-direction: column;
                    min-height: 100dvh;
                }
                @media (min-width: 768px) {
                    .zen-shell {
                        flex-direction: row;
                        height: 100dvh;
                        max-height: 100dvh;
                        overflow: hidden;
                    }
                }
                .zen-sidebar {
                    flex-shrink: 0;
                    overflow-y: auto;
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .zen-sidebar::-webkit-scrollbar { display: none; }

                .zen-content {
                    flex: 1;
                    overflow-y: auto;
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .zen-content::-webkit-scrollbar { display: none; }

                /* ─────────────────────────────────────────────────
                   CHAT MODAL — mesaj scroll, input altta sabit
                ───────────────────────────────────────────────── */
                .zenspace-chat-body {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 0;
                }
                .zenspace-chat-body > div {
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    min-height: 0 !important;
                }
                .zenspace-chat-body > div > div:first-child {
                    flex: 1 1 0% !important;
                    min-height: 0 !important;
                    overflow-y: auto !important;
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
                .zenspace-chat-body > div > div:first-child::-webkit-scrollbar {
                    display: none !important;
                }
                .zenspace-chat-body > div > div:last-child {
                    flex-shrink: 0 !important;
                    position: relative !important;
                }

                /* ─────────────────────────────────────────────────
                   SIYAH BAR FIX — html/body bg rengi
                   md:my-8 margin dışı alan siyah görünüyordu
                ───────────────────────────────────────────────── */
                html, body {
                    background-color: #f0f0f0 !important;
                }
            `}} />

            <div className="min-h-[100dvh] bg-[#f7f7f7] text-[#333] font-sans selection:bg-o-neutral-200">

                {/* AMBIENT BG */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-[#f2f2f2]" />
                </div>

                {/* ── MAIN SHELL ─────────────────────────────────
                    Düzeltme: h-screen + overflow-hidden kaldırıldı
                    md'de 2rem margin → rounded köşeler görünür
                ────────────────────────────────────────────── */}
                <div className="relative z-10 w-full bg-white shadow-xl border-x border-o-neutral-100 md:max-w-6xl md:mx-auto overflow-hidden zen-shell">

                    {/* ── SIDEBAR ── */}
                    <aside className="zen-sidebar w-full md:w-[380px] bg-white p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-o-neutral-100">
                        <div>
                            {/* Avatar */}
                            <div className="mb-10">
                                <div className="relative mb-6 w-fit">
                                    <div className="absolute -inset-2 rounded-[2rem] bg-o-neutral-50 border border-o-neutral-100" />
                                    <Avatar className="w-20 h-20 rounded-[1.5rem] border border-o-neutral-200 relative z-10">
                                        <AvatarImage src={profile.avatarUrl || ""} className="object-cover" />
                                        <AvatarFallback className="bg-o-neutral-100 text-o-neutral-500 font-light text-xl rounded-[1.5rem]">
                                            {profile.name ? profile.name.slice(0, 2) : "??"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full bg-o-emerald-400 border-2 border-white z-20" />
                                </div>

                                <h1 className="text-2xl font-semibold tracking-tight text-o-neutral-900 mb-1.5">
                                    {profile.name}
                                </h1>
                                <p className="text-o-neutral-500 font-light leading-relaxed text-sm">
                                    {profile.headline}
                                </p>
                            </div>

                            {/* Bio */}
                            {profile.bio && (
                                <p className="text-sm text-o-neutral-400 leading-relaxed mb-8 pl-4 border-l-2 border-o-neutral-100">
                                    {profile.bio}
                                </p>
                            )}

                            {/* CTAs */}
                            <nav className="space-y-3 mb-10">
                                <Button
                                    onClick={() => setShowBooking(true)}
                                    variant="outline"
                                    className="w-full justify-between h-12 rounded-2xl text-o-neutral-600 border-o-neutral-200 hover:bg-o-neutral-50 hover:text-black transition-all font-normal text-sm"
                                >
                                    <span>Get in Touch</span>
                                    <MoveRight className="w-4 h-4" />
                                </Button>
                                <Button
                                    onClick={() => setIsChatOpen(true)}
                                    className="w-full justify-between h-12 rounded-2xl bg-o-neutral-900 text-white hover:bg-black transition-all font-normal text-sm"
                                >
                                    <span>AI Assistant</span>
                                    <MessageSquare className="w-4 h-4" />
                                </Button>
                            </nav>

                            {/* Links */}
                            {profile.links && profile.links.length > 0 && (
                                <div className="flex flex-wrap gap-x-4 gap-y-2 mb-8">
                                    {profile.links.map((link, i) => (
                                        <a
                                            key={i}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs text-o-neutral-400 hover:text-o-neutral-900 transition-colors border-b border-transparent hover:border-o-neutral-900 pb-0.5"
                                        >
                                            {link.title}
                                        </a>
                                    ))}
                                </div>
                            )}

                            {/* Skills */}
                            {profile.skills && profile.skills.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill, i) => (
                                        <span
                                            key={i}
                                            className="px-3 py-1.5 bg-o-neutral-50 border border-o-neutral-100 rounded-2xl text-xs text-o-neutral-500 font-medium"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="mt-10 pt-6 border-t border-o-neutral-100 text-xs text-o-neutral-300">
                            <Branding />
                        </div>
                    </aside>

                    {/* ── MAIN CONTENT ── */}
                    <main className="zen-content bg-[#fafafa] p-8 md:p-10">
                        {profile.parsedWidgetSettings && (
                            <section className="max-w-2xl">
                                <h2 className="text-o-neutral-900 text-base font-medium mb-8 flex items-center gap-2">
                                    <Circle className="w-2.5 h-2.5 fill-o-neutral-900" />
                                    Essentials
                                </h2>
                                <WidgetRenderer
                                    settings={profile.parsedWidgetSettings}
                                    products={profile.products || []}
                                    username={profile.username}
                                    themeName="zenspace"
                                />
                            </section>
                        )}
                    </main>
                </div>

                {/* ═══════════════════════════════════════════════
                    CHAT MODAL
                    Mobil  : bottom-0, full width, h-[85vh], rounded-t-[2rem]
                    Desktop: ekran ortası, max-w-[480px], h-[680px], rounded-[2rem]
                    Yapı   : header (flex-shrink-0) + body (flex-1 min-h-0)
                ═══════════════════════════════════════════════ */}
                {isChatOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-50 bg-black/10 backdrop-blur-sm animate-in fade-in duration-200"
                            onClick={() => setIsChatOpen(false)}
                        />

                        {/* Modal Panel */}
                        <div className="fixed z-50 flex flex-col overflow-hidden
                            animate-in fade-in slide-in-from-bottom-6 duration-300
                            bottom-0 left-0 right-0 h-[85vh] rounded-t-[2rem]
                            md:inset-auto md:top-1/2 md:left-1/2
                            md:-translate-x-1/2 md:-translate-y-1/2
                            md:w-[480px] md:h-[680px] md:rounded-[2rem]
                            bg-white
                            shadow-[0_32px_80px_rgba(0,0,0,0.14)]
                            border border-o-neutral-100
                        ">
                            {/* Header — flex-shrink-0 */}
                            <div className="flex-shrink-0 px-6 py-5 border-b border-o-neutral-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-2xl bg-o-neutral-900 flex items-center justify-center">
                                        <MessageSquare className="w-4 h-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-o-neutral-900 leading-none">Assistant</p>
                                        <div className="flex items-center gap-1 mt-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-o-emerald-400 inline-block" />
                                            <p className="text-[11px] text-o-neutral-400">Online</p>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="w-9 h-9 rounded-2xl flex items-center justify-center bg-o-neutral-50 hover:bg-o-neutral-100 transition-colors text-o-neutral-500 hover:text-o-neutral-800"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Chat Body — flex-1 min-h-0 */}
                            <div className="flex-1 min-h-0 bg-o-neutral-50 zenspace-chat-body">
                                <WidgetThemeProvider themeName="zenspace">
                                    <ChatInterface
                                        username={profile.username}
                                        userName={profile.name}
                                        avatarUrl={profile.avatarUrl || undefined}
                                        onBookingIntent={() => {
                                            setIsChatOpen(false);
                                            setShowBooking(true);
                                        }}
                                        transparent={true}
                                    />
                                </WidgetThemeProvider>
                            </div>
                        </div>
                    </>
                )}

                <BookingModal
                    isOpen={showBooking}
                    onClose={() => setShowBooking(false)}
                    hostUsername={profile.username}
                    hostName={profile.name}
                />
            </div>
        </SessionProvider>
    );
}
