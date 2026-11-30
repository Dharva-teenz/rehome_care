import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import { getDbState, isDbReady } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import petRoutes from './routes/pet.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { createReport } from './controllers/report.controller.js';
import { authenticate } from './middleware/auth.middleware.js';

export const createApp = (): Express => {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
  }

  const rateLimitDefaults = {
    standardHeaders: true,
    legacyHeaders: false,
  } as const;

  app.use(
    rateLimit({
      ...rateLimitDefaults,
      windowMs: 15 * 60 * 1000,
      max: 1000,
      skip: (req) => req.path === '/health' || req.path === '/health/ready',
    })
  );

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'ReHome Care API',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      database: getDbState(),
      databaseReady: isDbReady(),
    });
  });

  app.get('/health/ready', (_req: Request, res: Response) => {
    const database = getDbState();
    const databaseReady = isDbReady();
    res.status(databaseReady ? 200 : 503).json({
      status: databaseReady ? 'ready' : 'not_ready',
      service: 'ReHome Care API',
      timestamp: new Date().toISOString(),
      database,
      databaseReady,
    });
  });

  app.get('/api', (_req: Request, res: Response) => {
    res.status(200).json({
      name: 'ReHome Care API',
      tagline: 'Find a Home. Give a Home.',
      endpoints: {
        health: '/health',
        ready: '/health/ready',
        auth: '/api/auth',
        pets: '/api/pets',
        reports: '/api/reports',
        admin: '/api/admin',
      },
    });
  });

  app.post('/api/reports', authenticate, createReport);

  app.use(
    '/api/auth',
    rateLimit({
      ...rateLimitDefaults,
      windowMs: 15 * 60 * 1000,
      max: 50,
    }),
    authRoutes
  );
  app.use('/api/pets', petRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (config.nodeEnv === 'production') {
      console.error('[API Error] request failed');
    } else {
      console.error('[API Error]', err);
    }
    res.status(500).json({
      success: false,
      message: config.nodeEnv === 'production' ? 'Internal server error' : err.message,
    });
  });

  return app;
};
