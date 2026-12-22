import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { getAccount, DEFAULT_PORTFOLIO } from "@/lib/portfolio";

// POST /api/portfolio/reset { all? }
//   default     -> deletes the orders of the ACTIVE portfolio only
//   all: true   -> complete reset: every portfolio's orders, extra portfolios and the watchlist;
//                  you're left with one empty "Portfolio 1"
export async function POST(request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { all = false } = await request.json().catch(() => ({}));
  const acc = await getAccount(userId);
  const db = await getDb();
  if (!all) {
    await db.collection("orders").deleteMany({ userId, portfolioId: acc.activePortfolio });
    await db.collection("users").updateOne({ userId }, { $pull: { limits: { portfolioId: acc.activePortfolio } } });
  } else {
    await db.collection("orders").deleteMany({ userId });
    await db.collection("users").updateOne({ userId }, { $set: {
      watchlist: [], limits: [], portfolios: [DEFAULT_PORTFOLIO], activePortfolio: DEFAULT_PORTFOLIO.id } });
  }
  return NextResponse.json({ ok: true });
}
