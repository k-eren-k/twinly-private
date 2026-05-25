import { Request, Response, NextFunction } from 'express';
import { metricsStore } from '../services/metricsStore.js';

// Extend Request type to include start time
declare global {
    namespace Express {
        interface Request {
            startTime?: number;
        }
    }
}

/**
 * Middleware to collect metrics for each request
 * Tracks response times, request counts, and error rates
 */
export const metricsCollector = (req: Request, res: Response, next: NextFunction): void => {
    // Record start time
    req.startTime = Date.now();

    // Increment request count
    metricsStore.incrementRequestCount();

    // Hook into response finish event
    res.on('finish', () => {
        const responseTime = Date.now() - (req.startTime || Date.now());
        const endpoint = req.path;
        const method = req.method;
        const statusCode = res.statusCode;

        // Record metrics
        metricsStore.recordRequest({
            endpoint,
            method,
            statusCode,
            responseTime,
            timestamp: Date.now()
        });

        // Track errors (4xx and 5xx)
        if (statusCode >= 400) {
            metricsStore.incrementErrorCount();
        }
    });

    next();
};
