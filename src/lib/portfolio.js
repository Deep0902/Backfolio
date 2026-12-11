import "server-only";
import { getDb } from "./db";

// Account doc per user: { userId, watchlist[] } in "users"
export async function getAccount(userId) {
  const db = await getDb();
  const users = db.collection("users");
  let acc = await users.findOne({ userId }, { projection: { _id: 0 } });
  if (!acc) {
    acc = { userId, watchlist: [], createdAt: new Date() };
    await users.insertOne({ ...acc });
  }
  return acc;
}

export async function getOrders(userId) {
  const db = await getDb();
  const orders = await db.collection("orders").find({ userId }).sort({ timestamp: -1 }).toArray();
  return orders.map(({ _id, ...o }) => ({ ...o, id: String(_id), timestamp: new Date(o.timestamp).getTime(),
                                         priceTime: o.priceTime ? new Date(o.priceTime).getTime() : null }));
}

/** Shares currently held of `symbol` (buys - sells). */
export async function heldQty(userId, symbol) {
  const db = await getDb();
  const [r] = await db.collection("orders").aggregate([
    { $match: { userId, symbol } },
    { $group: { _id: null, q: { $sum: { $cond: [{ $eq: ["$side", "BUY"] }, "$qty", { $multiply: ["$qty", -1] }] } } } },
  ]).toArray();
  return r?.q ?? 0;
}

export { checkHistory } from "./history";
