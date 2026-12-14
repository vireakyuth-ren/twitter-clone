import dns from "node:dns"
import mongoose from "mongoose"

dns.setServers(["8.8.8.8", "1.1.1.1"]) // same SRV workaround as db.ts

const MONGODB_URI = process.env.MONGODB_URI as string

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in .env")
}

type Cache = {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

const globalWithMongoose = globalThis as typeof globalThis & { mongoose?: Cache }
const cached: Cache = globalWithMongoose.mongoose ?? { conn: null, promise: null }
globalWithMongoose.mongoose = cached

export default async function dbConnect() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false })
  }

  try {
    cached.conn = await cached.promise
  } catch (err) {
    cached.promise = null
    throw err
  }

  return cached.conn
}