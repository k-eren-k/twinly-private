import { Paddle, Environment } from '@paddle/paddle-node-sdk';

const apiKey = process.env.PADDLE_API_KEY || '';
const environment = process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === 'sandbox' 
    ? Environment.sandbox 
    : Environment.production;

// Initialize Paddle backend client
export const paddle = new Paddle(apiKey, {
    environment
});
