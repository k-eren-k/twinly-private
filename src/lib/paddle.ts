import { Paddle, Environment } from '@paddle/paddle-node-sdk';
import { DEFAULT_PADDLE_API_KEY } from '@/lib/paddle-utils';

const apiKey = DEFAULT_PADDLE_API_KEY;

// Auto-detect environment based on API key prefix to prevent mismatch
const detectedEnv = apiKey.startsWith("pdl_live_") || apiKey.startsWith("live_") || apiKey.startsWith("apikey_")
    ? Environment.production
    : Environment.sandbox;

// Initialize Paddle backend client
export const paddle = new Paddle(apiKey, {
    environment: detectedEnv
});
