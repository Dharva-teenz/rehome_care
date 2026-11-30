import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

const startServer = async (): Promise<void> => {
  const connected = await connectDB();

  if (config.nodeEnv === 'production' && !connected) {
    throw new Error('Database connection failed in production');
  }

  const app = createApp();
  const server = app.listen(config.PORT, '0.0.0.0', () => {
    console.log(`[Server] ReHome Care API listening on 0.0.0.0:${config.PORT}`);
    console.log('[Server] Health endpoints: /health and /health/ready');
  });

  const shutdown = (signal: string): void => {
    console.log(`[Server] ${signal} received; shutting down`);
    const forceExit = setTimeout(() => {
      console.error('[Server] Shutdown timeout; forcing exit');
      process.exit(1);
    }, 10000);

    server.close(async () => {
      clearTimeout(forceExit);
      try {
        await mongoose.disconnect();
        console.log('[Server] Shutdown complete');
        process.exit(0);
      } catch {
        console.error('[Server] Error while closing database connection');
        process.exit(1);
      }
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((error: unknown) => {
  console.error('[Server] Fatal startup error:', error instanceof Error ? error.message : 'Unknown error');
  process.exit(1);
});
