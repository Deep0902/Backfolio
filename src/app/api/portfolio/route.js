import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { getAccount, getOrders } from "@/lib/portfolio";

// GET /api/portfolio -> { userId, watchlist, portfolios, activePortfolio, orders (of the active portfolio) }
export async function GET() {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const acc = await getAccount(userId);
  return NextResponse.json({ ...acc, orders: await getOrders(userId, acc.activePortfolio) });
}
