// Script to clear localhost blocks from Redis
// Run with: npx tsx scripts/clear-localhost-blocks.ts

import { getRedisClient, REDIS_KEYS } from "../src/lib/redis";

async function clearLocalhostBlocks() {
    const redis = getRedisClient();

    if (!redis) {
        console.log("Redis not available");
        return;
    }

    const localhostIPs = ["127.0.0.1", "::1", "localhost", "::ffff:127.0.0.1"];

    for (const ip of localhostIPs) {
        try {
            const key = REDIS_KEYS.blockedIP(ip);
            const deleted = await redis.del(key);
            if (deleted) {
                console.log(`✓ Cleared block for ${ip}`);
            } else {
                console.log(`- No block found for ${ip}`);
            }

            // Also clear abuse score
            const abuseKey = REDIS_KEYS.abuseScore(ip);
            await redis.del(abuseKey);
        } catch (error) {
            console.error(`Error clearing ${ip}:`, error);
        }
    }

    console.log("\n✅ Done! Restart your server now.");
    process.exit(0);
}

clearLocalhostBlocks();
