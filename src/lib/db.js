import "server-only";
import { MongoClient } from "mongodb";

// Accounts (sign-in + MongoDB) are optional. Without MONGODB_URI the app runs in guest-only
// mode: account routes answer "not signed in" / "sign-in disabled", and nothing touches a DB.
export const dbEnabled = Boolean(process.env.MONGODB_URI);

export async function getDb() {
  if (!dbEnabled) throw new Error("MongoDB is not configured (MONGODB_URI is missing)");
  // connect lazily on first use, and reuse one connection (also across hot reloads in dev)
  const g = globalThis;
  g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect().catch((e) => {
    g._mongo = undefined; // allow a retry on the next request
    throw e;
  });
  const client = await g._mongo;
  return client.db(process.env.DB_NAME);
}
