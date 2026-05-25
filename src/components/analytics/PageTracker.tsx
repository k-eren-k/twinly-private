"use client";

import { useEffect, useRef, useCallback } from "react";

interface PageTrackerProps {
    username: string;
}

export function PageTracker({ username }: PageTrackerProps) {
    const tracked = useRef(false);
    const maxScroll = useRef(0);
    const startTime = useRef(Date.now());

    const sendEvent = useCallback((eventType: string, metadata: any) => {
        const data = JSON.stringify({ username, eventType, metadata });
        if (navigator.sendBeacon) {
            navigator.sendBeacon("/api/track", new Blob([data], { type: 'application/json' }));
        } else {
            fetch("/api/track", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: data,
                keepalive: true
            }).catch(() => {});
        }
    }, [username]);

    // Track page view
    useEffect(() => {
        if (tracked.current) return;
        tracked.current = true;

        const track = async () => {
            try {
                await fetch("/api/track", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username,
                        eventType: "page_view",
                        metadata: {
                            referrer: document.referrer || null,
                            url: window.location.href,
                            screenWidth: window.innerWidth,
                            screenHeight: window.innerHeight,
                        }
                    })
                });
            } catch (error) {
                console.error("Tracking error:", error);
            }
        };

        track();
    }, [username]);

    // Track scroll depth
    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight > 0) {
                const scrollPercent = Math.round((scrollTop / docHeight) * 100);
                if (scrollPercent > maxScroll.current) {
                    maxScroll.current = scrollPercent;
                }
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Track time on page + scroll depth on leave
    useEffect(() => {
        const handleBeforeUnload = () => {
            const duration = Math.round((Date.now() - startTime.current) / 1000); // seconds
            sendEvent("page_leave", {
                duration,
                scrollDepth: maxScroll.current,
                url: window.location.href,
            });
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [sendEvent]);

    // Auto-track all external link clicks
    useEffect(() => {
        const handleLinkClick = async (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const link = target.closest('a');

            if (link && link.href) {
                const isExternal = !link.href.startsWith(window.location.origin) &&
                    !link.href.startsWith('/') &&
                    !link.href.startsWith('#');

                if (isExternal) {
                    const linkName = link.textContent?.trim() ||
                        link.title ||
                        link.getAttribute('aria-label') ||
                        new URL(link.href).hostname;

                    sendEvent("link_click", { linkName, linkUrl: link.href });
                }
            }
        };

        document.addEventListener('click', handleLinkClick);
        return () => document.removeEventListener('click', handleLinkClick);
    }, [username, sendEvent]);

    // Track chat widget interactions  
    useEffect(() => {
        const handleChatOpen = () => {
            sendEvent("chat_started", { url: window.location.href });
        };

        // Listen for a custom event that the chat widget can fire
        window.addEventListener("twinly:chat_open", handleChatOpen);
        return () => window.removeEventListener("twinly:chat_open", handleChatOpen);
    }, [sendEvent]);

    return null;
}

interface LinkTrackerProps {
    username: string;
    linkName: string;
    linkUrl: string;
    children: React.ReactNode;
    className?: string;
}

export function TrackedLink({ username, linkName, linkUrl, children, className }: LinkTrackerProps) {
    const handleClick = async () => {
        try {
            await fetch("/api/track", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username,
                    eventType: "link_click",
                    metadata: { linkName, linkUrl }
                })
            });
        } catch (error) {
            console.error("Link tracking error:", error);
        }
    };

    return (
        <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            className={className}
        >
            {children}
        </a>
    );
}


