import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { getAccount } from "@/lib/portfolio";
import { parseLimits } from "@/lib/limits";

// POST /api/limits { symbol, low, high } -> saves the stop loss / target of a stock in the
// active portfolio. Both blank -> the limits are removed.
export async function POST(request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { symbol, low, high } = await request.json().catch(() => ({}));
  if (!symbol) return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  const v = parseLimits(low, high);
  if (v.error) return NextResponse.json({ error: v.error }, { status: 400 });
  const { activePortfolio: portfolioId } = await getAccount(userId);
  const users = (await getDb()).collection("users");
  await users.updateOne({ userId }, { $pull: { limits: { portfolioId, symbol } } });
  if (v.low != null || v.high != null)
    await users.updateOne({ userId }, { $push: { limits: { portfolioId, symbol, low: v.low, high: v.high } } });
  return NextResponse.json({ ok: true });
}
