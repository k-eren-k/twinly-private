import { Paddle, Environment } from '@paddle/paddle-node-sdk';

const apiKey = process.env.PADDLE_API_KEY || "";

// Auto-detect environment based on API key prefix to prevent mismatch
const detectedEnv = apiKey.startsWith("pdl_live_") || apiKey.startsWith("live_") || apiKey.startsWith("apikey_")
    ? Environment.production
    : Environment.sandbox;

// Initialize Paddle backend client
export const paddle = new Paddle(apiKey, {
    environment: detectedEnv
});
