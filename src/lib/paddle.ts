import { Paddle, Environment } from '@paddle/paddle-node-sdk';

const apiKey = process.env.PADDLE_API_KEY || '';

// Auto-detect environment based on API key prefix to prevent mismatch
const detectedEnv = apiKey.startsWith("pdl_live_")
    ? Environment.production
    : apiKey.startsWith("pdl_test_")
        ? Environment.sandbox
        : (process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === 'sandbox' ? Environment.sandbox : Environment.production);

// Initialize Paddle backend client
export const paddle = new Paddle(apiKey, {
    environment: detectedEnv
});
