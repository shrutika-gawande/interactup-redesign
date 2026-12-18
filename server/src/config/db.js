import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, falling back to an in-memory MongoDB
 * instance when no local MongoDB daemon is running.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not defined");
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected successfully");
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log(`Connected to MongoDB at ${uri}`);
    return { mode: 'external', uri };
  } catch (err) {
    console.warn(`Local MongoDB unavailable (${err.message}). Starting embedded MongoMemoryServer...`);
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`Connected to embedded MongoDB at ${memUri}`);
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
