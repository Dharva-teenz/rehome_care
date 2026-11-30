import mongoose from 'mongoose';
import { config } from './env.js';

export type DbState = 'connected' | 'connecting' | 'disconnected' | 'disconnecting' | 'unknown';

export const getDbState = (): DbState => {
  switch (mongoose.connection.readyState) {
    case 0:
      return 'disconnected';
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'unknown';
  }
};

export const isDbReady = (): boolean => getDbState() === 'connected';

export const connectDB = async (): Promise<boolean> => {
  try {
    const conn = await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[MongoDB] Connected to ${conn.connection.host}`);
    return true;
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(`[MongoDB] Connection failed (${errorName}). Verify MONGODB_URI and database availability.`);
    return false;
  }
};
