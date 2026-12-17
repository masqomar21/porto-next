import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in your .env file');
}

declare global {
  var mongoose: { conn: typeof import('mongoose') | null; promise: Promise<typeof import('mongoose')> | null; failedUntil?: number };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  // Avoid a fresh 2s timeout on every request while the DB is down.
  if (cached.failedUntil && Date.now() < cached.failedUntil) {
    throw new Error('MongoDB temporarily unavailable');
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.failedUntil = Date.now() + 5000;
    throw e;
  }

  return cached.conn;
}

let warnedDbDown = false;

/** Runs a DB read with a fallback so public pages still render when Mongo is unreachable. */
export async function safeDb<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    await connectDB();
    warnedDbDown = false;
    return await work();
  } catch (error) {
    if (!warnedDbDown) {
      warnedDbDown = true;
      console.warn('MongoDB unavailable, serving fallback content:', (error as Error).message);
    }
    return fallback;
  }
}

/** Strips Mongoose prototypes/Buffer wrappers before passing data to Client Components. */
export function plain<T>(value: T): T {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

export default connectDB;
