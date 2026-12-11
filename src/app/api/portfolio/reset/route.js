import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { currentUser } from "@/lib/session";

// POST /api/portfolio/reset { all? }
//   default     -> deletes this user's orders (watchlist kept)
//   all: true   -> complete reset: orders AND watchlist
export async function POST(request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { all = false } = await request.json().catch(() => ({}));
  const db = await getDb();
  await db.collection("orders").deleteMany({ userId });
  if (all) await db.collection("users").updateOne({ userId }, { $set: { watchlist: [] } });
  return NextResponse.json({ ok: true });
}
