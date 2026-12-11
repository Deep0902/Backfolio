import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { getAccount, getOrders } from "@/lib/portfolio";

// GET /api/portfolio -> { userId, watchlist, orders }
export async function GET() {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const [acc, orders] = await Promise.all([getAccount(userId), getOrders(userId)]);
  return NextResponse.json({ ...acc, orders });
}
