import "server-only";
import { MongoClient } from "mongodb";

// Reuse one connection (also across hot reloads in dev)
const g = globalThis;
g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect();

export async function getDb() {
  const client = await g._mongo;
  return client.db(process.env.DB_NAME);
}
