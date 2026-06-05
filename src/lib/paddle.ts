import { Paddle, Environment } from '@paddle/paddle-node-sdk';
import { DEFAULT_PADDLE_API_KEY } from '@/lib/paddle-utils';

const apiKey = process.env.PADDLE_API_KEY || DEFAULT_PADDLE_API_KEY;

// Auto-detect environment based on API key prefix to prevent mismatch
const detectedEnv = apiKey.startsWith("pdl_live_") || apiKey.startsWith("live_") || apiKey.startsWith("apikey_")
    ? Environment.production
    : apiKey.startsWith("pdl_test_") || apiKey.startsWith("test_") || apiKey.startsWith("apikey_test_")
        ? Environment.sandbox
        : (process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === 'sandbox' ? Environment.sandbox : Environment.production);

// Initialize Paddle backend client
export const paddle = new Paddle(apiKey, {
    environment: detectedEnv
});
