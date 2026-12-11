import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { getAccount } from "@/lib/portfolio";

// POST /api/watchlist { symbol } -> adds it, or removes it if already there
export async function POST(request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { symbol } = await request.json().catch(() => ({}));
  if (!symbol) return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  const acc = await getAccount(userId);
  const op = acc.watchlist.includes(symbol) ? { $pull: { watchlist: symbol } } : { $addToSet: { watchlist: symbol } };
  await (await getDb()).collection("users").updateOne({ userId }, op);
  return NextResponse.json({ ok: true });
}
