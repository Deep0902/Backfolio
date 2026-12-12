import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { yf, pickQuote } from "@/lib/yahoo";
import { currentUser } from "@/lib/session";
import { getAccount, getOrders, heldQty } from "@/lib/portfolio";

// GET /api/orders -> orders of the active portfolio (newest first)
export async function GET() {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const acc = await getAccount(userId);
  return NextResponse.json({ orders: await getOrders(userId, acc.activePortfolio) });
}

// POST /api/orders { symbol, side: "BUY"|"SELL", qty } -> goes into the active portfolio
// The price is fetched here on the server, so the browser can't pick its own price.
export async function POST(request) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Please sign in to trade." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const symbol = String(body.symbol || "").toUpperCase();
  const side = body.side === "SELL" ? "SELL" : "BUY";
  const qty = Number(body.qty);
  if (!symbol) return NextResponse.json({ error: "Missing symbol." }, { status: 400 });
  if (!Number.isInteger(qty) || qty < 1)
    return NextResponse.json({ error: "Quantity must be a whole number of 1 or more." }, { status: 400 });

  let q;
  try { q = pickQuote(await yf.quote(symbol)); } catch { q = null; }
  if (!q?.price) return NextResponse.json({ error: "No live price available for this stock." }, { status: 400 });

  const value = qty * q.price;
  const portfolioId = (await getAccount(userId)).activePortfolio;
  if (side === "SELL") {
    const held = await heldQty(userId, portfolioId, symbol);
    if (qty > held) return NextResponse.json({ error: `You only hold ${held} shares of ${symbol}.` }, { status: 400 });
  }

  const db = await getDb();
  const order = { userId, portfolioId, symbol, name: q.name, currency: q.currency, side, qty, price: q.price, value,
                  timestamp: new Date() };
  const { insertedId } = await db.collection("orders").insertOne(order);
  return NextResponse.json({ order: { ...order, _id: undefined, userId: undefined, portfolioId: undefined, id: String(insertedId),
                                      timestamp: order.timestamp.getTime() } });
}
