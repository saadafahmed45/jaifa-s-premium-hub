import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failedAt?: number;
}

declare global {
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache || {
  conn: null,
  promise: null,
  failedAt: 0,
};

if (!global._mongooseCache) {
  global._mongooseCache = cached;
}

export function isPlaceholderMongoUri(uri?: string): boolean {
  if (!uri) return true;
  const trimmed = uri.trim();
  if (!trimmed) return true;
  if (
    trimmed.includes("<username>") ||
    trimmed.includes("<password>") ||
    trimmed.includes("@cluster0.mongodb.net")
  ) {
    return true;
  }
  return false;
}

export function hasMongoUri(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || isPlaceholderMongoUri(uri)) return false;
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

export async function connectDB(): Promise<typeof mongoose | null> {
  if (!hasMongoUri()) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  // Cooldown 20s after a transient failure so auth/session requests stay snappy
  if (cached.failedAt && Date.now() - cached.failedAt < 20_000) {
    return null;
  }

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI!.trim();
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        cached.failedAt = 0;
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        cached.failedAt = Date.now();
        console.warn("[JAIFA DB] Connection unavailable:", err instanceof Error ? err.message : err);
        return null as unknown as typeof mongoose;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn || null;
}
