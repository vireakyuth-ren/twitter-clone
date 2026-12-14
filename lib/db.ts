import dns from "node:dns"
import { MongoClient } from "mongodb"

dns.setServers(["8.8.8.8", "1.1.1.1"])

const uri = process.env.MONGODB_URI
if (!uri) throw new Error("Missing MONGODB_URI in .env")

const globalForMongo = globalThis as unknown as { mongo?: MongoClient }

const client = globalForMongo.mongo ?? new MongoClient(uri)
if (process.env.NODE_ENV !== "production") globalForMongo.mongo = client

export default client