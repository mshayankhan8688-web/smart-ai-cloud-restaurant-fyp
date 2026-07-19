import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { isDevStoreMode } from '../store/devStore.js';

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/savory_bites';

export async function connectDatabase(): Promise<typeof mongoose | null> {
  if (isDevStoreMode()) {
    console.log('Using in-memory data store (no MongoDB install required)');
    return null;
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
    return mongoose;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Tip: set USE_MEMORY_DB=true in backend/.env to run without MongoDB');
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

export function isDatabaseConnected(): boolean {
  return isDevStoreMode() || mongoose.connection.readyState === 1;
}
