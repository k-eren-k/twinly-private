import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

interface LinktreeLink {
    title: string;
    url: string;
    icon?: string;
}

function detectIcon(url: string): string {
    const lower = url.toLowerCase();
    if (lower.includes("instagram.com") || lower.includes("instagram")) return "instagram";
    if (lower.includes("twitter.com") || lower.includes("x.com")) return "twitter";
    if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
    if (lower.includes("tiktok.com")) return "tiktok";
    if (lower.includes("spotify.com") || lower.includes("spotify")) return "spotify";
    if (lower.includes("github.com")) return "github";
    if (lower.includes("linkedin.com")) return "linkedin";
    if (lower.includes("discord.com") || lower.includes("discord.gg")) return "discord";
    if (lower.includes("twitch.tv")) return "twitch";
    if (lower.includes("facebook.com")) return "facebook";
    if (lower.includes("pinterest.com")) return "pinterest";
    if (lower.includes("telegram.") || lower.includes("t.me")) return "telegram";
    if (lower.includes("whatsapp.")) return "whatsapp";
    if (lower.includes("letterboxd.com")) return "letterboxd";
    if (lower.includes("soundcloud.com")) return "soundcloud";
    if (lower.includes("patreon.com")) return "patreon";
    if (lower.includes("ko-fi.com")) return "kofi";
    if (lower.includes("buymeacoffee.com")) return "coffee";
    if (lower.includes("mailto:")) return "mail";
    return "globe";
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { username } = await request.json();

        if (!username || typeof username !== "string") {
            return NextResponse.json({ error: "Username is required" }, { status: 400 });
        }

        // Clean username
        const cleanUsername = username.trim().replace(/^@/, "").toLowerCase();

        // Fetch Linktree page
        const linktreeUrl = `https://linktr.ee/${cleanUsername}`;

        const response = await fetch(linktreeUrl, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.5",
            },
        });

        if (!response.ok) {
            if (response.status === 404) {
                return NextResponse.json({ error: "Linktree profile not found" }, { status: 404 });
            }
            throw new Error(`Failed to fetch Linktree: ${response.status}`);
        }

        const html = await response.text();
        const links: LinktreeLink[] = [];

        // Method 1: Look for __NEXT_DATA__ JSON which contains all links
        const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([^<]+)<\/script>/i);

        if (nextDataMatch) {
            try {
                const data = JSON.parse(nextDataMatch[1]);
                const pageProps = data?.props?.pageProps;

                // Try different paths where links might be stored
                let linkItems = pageProps?.links ||
                    pageProps?.account?.links ||
                    pageProps?.account?.socialLinks ||
                    [];

                // Also check for linkBridges or similar
                if (pageProps?.account?.linkBridges) {
                    linkItems = [...linkItems, ...pageProps.account.linkBridges];
                }

                for (const link of linkItems) {
                    if (link.url) {
                        links.push({
                            title: link.title || link.name || "Link",
                            url: link.url,
                            icon: detectIcon(link.url),
                        });
                    }
                }
            } catch (e) {
                console.log("JSON parsing failed, trying regex methods");
            }
        }

        // Method 2: Look for specific button patterns in HTML
        if (links.length === 0) {
            // Pattern for data-testid buttons with links
            const buttonPattern = /data-testid="LinkButton"[^>]*href="([^"]+)"[^>]*>[\s\S]*?(?:<p[^>]*>([^<]*)<\/p>|>([^<]+)<)/gi;
            let match;
            while ((match = buttonPattern.exec(html)) !== null) {
                const url = match[1];
                const title = (match[2] || match[3] || "").trim();
                if (url && !url.includes("linktr.ee")) {
                    links.push({ title: title || "Link", url, icon: detectIcon(url) });
                }
            }
        }

        // Method 3: Look for anchor tags with external links
        if (links.length === 0) {
            // More aggressive pattern for any external links
            const anchorPattern = /<a[^>]*href="(https?:\/\/(?!linktr\.ee)[^"]+)"[^>]*>[\s\S]*?<\/a>/gi;
            const seenUrls = new Set<string>();
            let match;

            while ((match = anchorPattern.exec(html)) !== null) {
                const url = match[1];
                const fullMatch = match[0];

                // Skip if already seen
                if (seenUrls.has(url)) continue;
                seenUrls.add(url);

                // Try to extract title from the anchor content
                const titleMatch = fullMatch.match(/>([^<]+)</);
                let title = titleMatch ? titleMatch[1].trim() : "";

                // Also try data-title or aria-label
                const dataTitle = fullMatch.match(/(?:data-title|aria-label)="([^"]+)"/i);
                if (dataTitle) title = dataTitle[1].trim();

                // Clean up title
                title = title.replace(/\s+/g, " ").trim();

                // Skip very short or empty titles, and skip common navigation links
                if (title.length > 1 &&
                    !url.includes("/cookie") &&
                    !url.includes("/privacy") &&
                    !url.includes("/terms")) {
                    links.push({ title: title || "Link", url, icon: detectIcon(url) });
                }
            }
        }

        // Method 4: Extract from any JSON-like data in the page
        if (links.length === 0) {
            const jsonPattern = /"url"\s*:\s*"(https?:\/\/(?!linktr\.ee)[^"]+)"[^}]*"title"\s*:\s*"([^"]+)"/gi;
            const reversePattern = /"title"\s*:\s*"([^"]+)"[^}]*"url"\s*:\s*"(https?:\/\/(?!linktr\.ee)[^"]+)"/gi;

            let match;
            while ((match = jsonPattern.exec(html)) !== null) {
                links.push({ title: match[2], url: match[1], icon: detectIcon(match[1]) });
            }
            while ((match = reversePattern.exec(html)) !== null) {
                links.push({ title: match[1], url: match[2], icon: detectIcon(match[2]) });
            }
        }

        // Remove duplicates (by URL)
        const uniqueLinks = links.filter((link, index, self) =>
            index === self.findIndex(l => l.url === link.url)
        ).slice(0, 30);

        if (uniqueLinks.length === 0) {
            return NextResponse.json({
                error: "No links found. The profile may be private or have no links."
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            username: cleanUsername,
            links: uniqueLinks,
            count: uniqueLinks.length,
        });

    } catch (error: any) {
        console.error("Linktree import error:", error);
        return NextResponse.json({
            error: error.message || "Failed to import from Linktree"
        }, { status: 500 });
    }
}

