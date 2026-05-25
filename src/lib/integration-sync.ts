import { prisma } from "@/lib/db";
import { encrypt } from "@/lib/encryption";

// --- Spotify Sync (Enhanced) ---
export async function syncSpotifyData(userId: string) {
    const profile = await prisma.profile.findUnique({
        where: { userId },
        select: { spotifyAccessToken: true, spotifyConnected: true }
    });

    if (!profile?.spotifyConnected || !profile.spotifyAccessToken) return;

    const headers = { Authorization: `Bearer ${profile.spotifyAccessToken}` };

    try {
        // 1. Fetch Recently Played (Last 20)
        const recentResponse = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=20", { headers });

        if (recentResponse.ok) {
            const data = await recentResponse.json();
            const tracks = data.items.slice(0, 10).map((item: any) =>
                `- ${item.track.name} by ${item.track.artists[0].name}`
            ).join("\n");

            await updateKnowledgeBlock(
                userId,
                "spotify_recent",
                "🎵 Recently Listened",
                `Last songs I listened to:\n${tracks}`,
                "music"
            );
        }

        // 2. Fetch Top Tracks (All Time)
        const topTracksResponse = await fetch("https://api.spotify.com/v1/me/top/tracks?limit=10&time_range=long_term", { headers });

        if (topTracksResponse.ok) {
            const data = await topTracksResponse.json();
            const tracks = data.items.map((track: any, i: number) =>
                `${i + 1}. **${track.name}** by ${track.artists[0].name}`
            ).join("\n");

            await updateKnowledgeBlock(
                userId,
                "spotify_top_tracks",
                "🎵 All-Time Favorite Tracks",
                `My most played songs of all time:\n${tracks}`,
                "music"
            );
        }

        // 3. Fetch Top Artists (Short + Long Term)
        const topArtistsShort = await fetch("https://api.spotify.com/v1/me/top/artists?limit=5&time_range=short_term", { headers });
        const topArtistsLong = await fetch("https://api.spotify.com/v1/me/top/artists?limit=10&time_range=long_term", { headers });

        let artistContent = "";

        if (topArtistsShort.ok) {
            const data = await topArtistsShort.json();
            const artists = data.items.map((a: any) => a.name).join(", ");
            artistContent += `🔥 Currently Listening To: ${artists}\n\n`;

            // Extract genres from top artists
            const genres = new Set<string>();
            data.items.forEach((a: any) => a.genres.slice(0, 2).forEach((g: string) => genres.add(g)));
            if (genres.size > 0) {
                artistContent += `🎸 Favorite Genres: ${[...genres].slice(0, 8).join(", ")}\n\n`;
            }
        }

        if (topArtistsLong.ok) {
            const data = await topArtistsLong.json();
            const artists = data.items.map((a: any, i: number) => `${i + 1}. ${a.name}`).join("\n");
            artistContent += `📊 All-Time Top Artists:\n${artists}`;
        }

        if (artistContent) {
            await updateKnowledgeBlock(
                userId,
                "spotify_artists",
                "🎵 Music Taste & Artists",
                artistContent,
                "music"
            );
        }

        // 4. Fetch User Playlists
        const playlistsResponse = await fetch("https://api.spotify.com/v1/me/playlists?limit=10", { headers });

        if (playlistsResponse.ok) {
            const data = await playlistsResponse.json();
            const playlists = data.items
                .filter((p: any) => p.public)
                .slice(0, 5)
                .map((p: any) => `- **${p.name}** (${p.tracks.total} tracks)`)
                .join("\n");

            if (playlists) {
                await updateKnowledgeBlock(
                    userId,
                    "spotify_playlists",
                    "🎵 Public Playlists",
                    `My public playlists:\n${playlists}`,
                    "music"
                );
            }
        }

    } catch (error) {
        console.error("Spotify Sync Error:", error);
    }
}

// --- GitHub Sync (Enhanced) ---
export async function syncGitHubData(userId: string) {
    const profile = await prisma.profile.findUnique({
        where: { userId },
        select: { githubAccessToken: true, githubConnected: true, githubUsername: true }
    });

    if (!profile?.githubConnected || !profile.githubAccessToken || !profile.githubUsername) return;

    const headers = {
        Authorization: `Bearer ${profile.githubAccessToken}`,
        Accept: "application/vnd.github.v3+json"
    };

    try {
        // 1. Fetch User Profile Info
        const userResponse = await fetch(`https://api.github.com/users/${profile.githubUsername}`, { headers });

        if (userResponse.ok) {
            const userData = await userResponse.json();
            const joinYear = new Date(userData.created_at).getFullYear();
            const profileContent = `
GitHub Profile of ${userData.name || userData.login}:
- 📅 Joined GitHub in ${joinYear} (${new Date().getFullYear() - joinYear} years of experience)
- 👥 Followers: ${userData.followers} | Following: ${userData.following}
- 📦 Public Repositories: ${userData.public_repos}
- 🏢 Company: ${userData.company || "Not specified"}
- 📍 Location: ${userData.location || "Not specified"}
- 🌐 Blog: ${userData.blog || "None"}
- 📝 Bio: ${userData.bio || "No bio set"}
            `.trim();

            await updateKnowledgeBlock(
                userId,
                "github_profile",
                "💻 GitHub Profile Overview",
                profileContent,
                "coding"
            );
        }

        // 2. Fetch Repositories (sorted by stars to get best repos)
        const reposResponse = await fetch(`https://api.github.com/users/${profile.githubUsername}/repos?sort=stars&per_page=20&type=owner`, { headers });

        if (reposResponse.ok) {
            const repos = await reposResponse.json();

            // Calculate language stats
            const languageStats: Record<string, number> = {};
            let totalStars = 0;
            let totalForks = 0;

            for (const repo of repos) {
                if (repo.language) {
                    languageStats[repo.language] = (languageStats[repo.language] || 0) + 1;
                }
                totalStars += repo.stargazers_count;
                totalForks += repo.forks_count;
            }

            const topLanguages = Object.entries(languageStats)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([lang, count]) => `${lang} (${count} repos)`)
                .join(", ");

            // Top 10 repos with details
            const topRepos = repos.slice(0, 10).map((repo: any) => {
                return `- **${repo.name}** ${repo.stargazers_count > 0 ? `⭐ ${repo.stargazers_count}` : ""}: ${repo.description || "No description"} (${repo.language || "N/A"})`;
            }).join("\n");

            const repoContent = `
GitHub Statistics:
- ⭐ Total Stars: ${totalStars}
- 🔀 Total Forks: ${totalForks}
- 🗂️ Total Public Repos: ${repos.length}
- 💻 Top Languages: ${topLanguages}

Most Popular Projects:
${topRepos}

GitHub Profile: https://github.com/${profile.githubUsername}
            `.trim();

            await updateKnowledgeBlock(
                userId,
                "github_repos",
                "💻 GitHub Projects & Skills",
                repoContent,
                "coding"
            );
        }

        // 3. Fetch README from top starred repo (for project details)
        const topRepoResponse = await fetch(`https://api.github.com/users/${profile.githubUsername}/repos?sort=stars&per_page=1`, { headers });

        if (topRepoResponse.ok) {
            const [topRepo] = await topRepoResponse.json();
            if (topRepo) {
                const readmeResponse = await fetch(`https://api.github.com/repos/${profile.githubUsername}/${topRepo.name}/readme`, { headers });

                if (readmeResponse.ok) {
                    const readmeData = await readmeResponse.json();
                    const readmeContent = Buffer.from(readmeData.content, 'base64').toString('utf-8');

                    // Truncate to first 1500 chars to avoid too much data
                    const truncatedReadme = readmeContent.length > 1500
                        ? readmeContent.substring(0, 1500) + "..."
                        : readmeContent;

                    await updateKnowledgeBlock(
                        userId,
                        "github_top_project",
                        `🌟 Top Project: ${topRepo.name}`,
                        `${topRepo.description || "No description"}\n\n---\n\n${truncatedReadme}`,
                        "coding"
                    );
                }
            }
        }

        // 4. Fetch Oldest Repository
        const oldestRepoResponse = await fetch(`https://api.github.com/users/${profile.githubUsername}/repos?sort=created&direction=asc&per_page=1`, { headers });

        if (oldestRepoResponse.ok) {
            const [oldestRepo] = await oldestRepoResponse.json();
            if (oldestRepo) {
                const createdDate = new Date(oldestRepo.created_at).toLocaleDateString();
                await updateKnowledgeBlock(
                    userId,
                    "github_oldest_repo",
                    "🕰️ First GitHub Project",
                    `My journey started with **${oldestRepo.name}** (Created: ${createdDate})\nDescription: ${oldestRepo.description || "No description"}\nLanguage: ${oldestRepo.language || "N/A"}`,
                    "coding"
                );
            }
        }

    } catch (error) {
        console.error("GitHub Sync Error:", error);
    }
}


// --- Discord Sync ---
export async function syncDiscordData(userId: string) {
    const profile = await prisma.profile.findUnique({
        where: { userId },
        select: { discordAccessToken: true, discordConnected: true }
    });

    if (!profile?.discordConnected || !profile.discordAccessToken) return;

    try {
        const userResponse = await fetch("https://discord.com/api/users/@me", {
            headers: { Authorization: `Bearer ${profile.discordAccessToken}` }
        });

        if (userResponse.ok) {
            const user = await userResponse.json();
            await updateKnowledgeBlock(
                userId,
                "discord_profile",
                "🎮 Discord Profile",
                `My Discord account is ${user.username} (ID: ${user.id}).`,
                "social"
            );
        }
    } catch (error) {
        console.error("Discord Sync Error:", error);
    }
}

// --- Twitter Sync (Mocked for safety if API limits hit) ---
export async function syncTwitterData(userId: string) {
    // Twitter API is expensive, checking if we have access
    const profile = await prisma.profile.findUnique({
        where: { userId },
        select: { twitterAccessToken: true, twitterConnected: true }
    });

    if (!profile?.twitterConnected || !profile.twitterAccessToken) return;

    try {
        // Implement if paying for Basic Tier, otherwise this often fails on free
        // For now, we stub this or use user info
        const userResponse = await fetch("https://api.twitter.com/2/users/me", {
            headers: { Authorization: `Bearer ${profile.twitterAccessToken}` }
        });

        if (userResponse.ok) {
            const { data } = await userResponse.json();
            if (data) {
                await updateKnowledgeBlock(
                    userId,
                    "twitter_profile",
                    "🐦 Twitter Profile",
                    `My Twitter handle is @${data.username}.`,
                    "social"
                );
            }
        }
    } catch (error) {
        console.error("Twitter Sync Error:", error);
    }
}

// --- Google Calendar Sync ---
export async function syncGoogleCalendarData(userId: string) {
    const profile = await prisma.profile.findUnique({
        where: { userId },
        select: { googleCalendarToken: true, googleCalendarConnected: true }
    });

    if (!profile?.googleCalendarConnected || !profile.googleCalendarToken) return;

    try {
        const now = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(now.getDate() + 7);

        const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${now.toISOString()}&timeMax=${nextWeek.toISOString()}&singleEvents=true&orderBy=startTime`, {
            headers: { Authorization: `Bearer ${profile.googleCalendarToken}` }
        });

        if (response.ok) {
            const data = await response.json();
            const events = data.items.map((event: any) => {
                const start = event.start.dateTime || event.start.date;
                return `- **${event.summary}**: ${new Date(start).toLocaleString()}`;
            }).join("\n");

            const content = events.length > 0
                ? `My upcoming calendar events for the next 7 days:\n${events}`
                : "I have no upcoming events on my Google Calendar for the next 7 days.";

            await updateKnowledgeBlock(
                userId,
                "google_calendar",
                "📅 Calendar Events",
                content,
                "personal"
            );
        }
    } catch (error) {
        console.error("Google Calendar Sync Error:", error);
    }
}


// --- Helper to Update/Create Knowledge Block ---
async function updateKnowledgeBlock(userId: string, externalId: string, title: string, content: string, category: string) {

    // Check if block exists
    const existing = await prisma.knowledgeBlock.findFirst({
        where: { userId, externalId, source: "auto" }
    });

    if (existing) {
        // Update
        await prisma.knowledgeBlock.update({
            where: { id: existing.id },
            data: {
                content: encrypt(content),
                title, // Update title in case format changes
                updatedAt: new Date()
            }
        });
    } else {
        // Create
        await prisma.knowledgeBlock.create({
            data: {
                userId,
                title,
                content: encrypt(content),
                category,
                source: "auto",
                externalId,
                priority: 5 // Default priority for synced data
            }
        });
    }
}

