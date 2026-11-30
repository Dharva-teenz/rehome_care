import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import petRoutes from './routes/pet.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { createReport } from './controllers/report.controller.js';
import { authenticate } from './middleware/auth.middleware.js';

export const createApp = (): Express => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  if (config.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // Health and System Check
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'ReHome Care API',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
    });
  });

  // Base API index
  app.get('/api', (_req: Request, res: Response) => {
    res.status(200).json({
      name: 'ReHome Care API',
      tagline: 'Find a Home. Give a Home.',
      endpoints: {
        health: '/health',
        auth: '/api/auth',
        pets: '/api/pets',
        reports: '/api/reports',
        admin: '/api/admin',
      },
    });
  });

  // User Reporting Endpoint
  app.post('/api/reports', authenticate, createReport);

  // Mount API modules
  app.use('/api/auth', authRoutes);
  app.use('/api/pets', petRoutes);
  app.use('/api/admin', adminRoutes);

  // Global 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  });

  // Global error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err);
    res.status(500).json({
      success: false,
      message: config.nodeEnv === 'production' ? 'Internal server error' : err.message,
    });
  });

  return app;
};
