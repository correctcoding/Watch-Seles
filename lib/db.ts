// Cached Mongoose connection — safe for serverless (one connection reused
// across invocations instead of a new one per request).
import mongoose from "mongoose";
import { getEnv } from "./env";

declare global {
  var _mongooseCache:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

const cache = (globalThis._mongooseCache ??= { conn: null, promise: null });

export async function connectDb(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(getEnv().MONGODB_URI, {
      bufferCommands: false,
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null; // allow retry after a failed connect
    throw err;
  }
  return cache.conn;
}
