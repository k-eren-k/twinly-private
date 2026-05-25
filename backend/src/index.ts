import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables from parent directory
dotenv.config({ path: '../.env' });

// Import routes
import healthRoutes from './routes/health.js';

// Import middleware
import { metricsCollector } from './middleware/metricsCollector.js';

// Config
const PORT = process.env.BACKEND_PORT || 3001;
const isProduction = process.env.NODE_ENV === 'production';

// Create Express app
const app = express();

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS configuration
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Compression
app.use(compression());

// Request logging
app.use(morgan(isProduction ? 'combined' : 'dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Metrics collection middleware - tracks response times
app.use(metricsCollector);

// Health check routes
app.use('/api/health', healthRoutes);

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
    res.json({
        name: 'Folio Backend API',
        version: '1.0.0',
        status: 'running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested endpoint does not exist'
    });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server Error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: isProduction ? 'An unexpected error occurred' : err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                    FOLIO BACKEND API                       ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log(`║  🚀 Server running on port ${PORT}                           ║`);
    console.log(`║  📊 Health check: http://localhost:${PORT}/api/health         ║`);
    console.log(`║  🔍 Detailed: http://localhost:${PORT}/api/health/detailed    ║`);
    console.log(`║  📈 Metrics: http://localhost:${PORT}/api/health/metrics      ║`);
    console.log('╚════════════════════════════════════════════════════════════╝');
});

export default app;
