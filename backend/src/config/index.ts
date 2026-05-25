import path from 'path';

// Environment Configuration
export const config = {
    // Server
    port: parseInt(process.env.BACKEND_PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',

    // Database
    databaseUrl: process.env.DATABASE_URL || 'file:../prisma/dev.db',

    // Redis
    redisUrl: process.env.UPSTASH_REDIS_REST_URL,
    redisToken: process.env.UPSTASH_REDIS_REST_TOKEN,

    // Frontend
    frontendUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

    // Health Check Settings
    healthCheck: {
        interval: parseInt(process.env.HEALTH_CHECK_INTERVAL || '30000', 10),
        retentionHours: parseInt(process.env.METRICS_RETENTION_HOURS || '24', 10),
        timeout: 5000, // ms
    },

    // External Services
    spotify: {
        clientId: process.env.SPOTIFY_CLIENT_ID,
        clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        geminiKey: process.env.GEMINI_API_KEY,
    },
    openai: {
        apiKey: process.env.OPENAI_API_KEY,
    },
    ollama: {
        url: process.env.OLLAMA_URL || 'http://localhost:11434',
    },
    discord: {
        clientId: process.env.DISCORD_CLIENT_ID,
        clientSecret: process.env.DISCORD_CLIENT_SECRET,
    },
    github: {
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
    auth: {
        url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    },
    email: {
        host: process.env.EMAIL_SERVER_HOST,
        port: parseInt(process.env.EMAIL_SERVER_PORT || '587', 10),
    },
    storage: {
        uploadDir: path.resolve(process.cwd(), '../public/uploads'),
    }
};

export default config;
