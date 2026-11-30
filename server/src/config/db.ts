import mongoose from 'mongoose';
import { config } from './env.js';

export const connectDB = async (): Promise<boolean> => {
  try {
    const conn = await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[MongoDB] Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn('[MongoDB] Database connection warning:', (error as Error).message);
    console.warn('[MongoDB] Running in offline/standalone mock-fallback mode if DB server is unreachable.');
    return false;
  }
};
