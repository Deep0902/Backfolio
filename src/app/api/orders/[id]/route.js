import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { priceAt } from "@/lib/yahoo";
import { currentUser } from "@/lib/session";
import { checkHistory } from "@/lib/portfolio";

// PATCH /api/orders/:id  { timestamp, qty }
// Edits an order's date/time and quantity. The price is re-fetched from market history at that
// moment. P&L is computed from the orders, so it updates automatically.
export async function PATCH(request, { params }) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const when = new Date(body.timestamp);
  const qty = Number(body.qty);
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Unknown order." }, { status: 404 });
  if (Number.isNaN(when.getTime())) return NextResponse.json({ error: "Invalid date/time." }, { status: 400 });
  if (when > new Date()) return NextResponse.json({ error: "Date/time can't be in the future." }, { status: 400 });
  if (!Number.isInteger(qty) || qty < 1)
    return NextResponse.json({ error: "Quantity must be a whole number of 1 or more." }, { status: 400 });

  const db = await getDb();
  const orders = db.collection("orders");
  const order = await orders.findOne({ _id: new ObjectId(id), userId });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  let hist;
  try { hist = await priceAt(order.symbol, when); } catch { hist = null; }
  if (!hist) return NextResponse.json({ error: `No market price found for ${order.symbol} around that time.` }, { status: 400 });

  const changes = { timestamp: when, qty, price: hist.price, value: hist.price * qty, priceTime: hist.priceTime, edited: true };

  // make sure no sell ends up selling shares that weren't held at that time (same portfolio only)
  const all = await orders.find({ userId, portfolioId: order.portfolioId }).toArray();
  const check = checkHistory(all.map((o) => (o._id.equals(order._id) ? { ...o, ...changes } : o)));
  if (check.error) return NextResponse.json({ error: check.error }, { status: 400 });

  await orders.updateOne({ _id: order._id }, { $set: changes });
  return NextResponse.json({ ok: true, price: hist.price, priceTime: hist.priceTime.getTime(), oldPrice: order.price });
}

// DELETE /api/orders/:id -> removes the order. P&L is computed from the remaining orders,
// so it updates automatically. Refused if a later sell would then sell shares not held.
export async function DELETE(request, { params }) {
  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Unknown order." }, { status: 404 });

  const orders = (await getDb()).collection("orders");
  const order = await orders.findOne({ _id: new ObjectId(id), userId });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const all = await orders.find({ userId, portfolioId: order.portfolioId }).toArray();
  const check = checkHistory(all.filter((o) => !o._id.equals(id)));
  if (check.error) return NextResponse.json({ error: `Can't delete: ${check.error}` }, { status: 400 });

  await orders.deleteOne({ _id: new ObjectId(id), userId });
  return NextResponse.json({ ok: true });
}
