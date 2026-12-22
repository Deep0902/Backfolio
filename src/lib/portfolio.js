import "server-only";
import { getDb } from "./db";

// Every user has one or more portfolios; every order belongs to one (order.portfolioId).
// users doc: { userId, watchlist[], portfolios: [{ id, name }], activePortfolio, createdAt,
//              limits: [{ portfolioId, symbol, low, high }] }  (optional stop loss / target per stock)
export const DEFAULT_PORTFOLIO = { id: "default", name: "Portfolio 1" };

/** Loads (or creates) the user's account. Older accounts without portfolios are upgraded:
 *  they get "Portfolio 1" and all their existing orders are moved into it. */
export async function getAccount(userId) {
  const db = await getDb();
  const users = db.collection("users");
  let acc = await users.findOne({ userId }, { projection: { _id: 0 } });
  if (!acc) {
    acc = { userId, watchlist: [], createdAt: new Date() };
    await users.insertOne({ ...acc });
  }
  if (!acc.portfolios?.length) {
    acc.portfolios = [DEFAULT_PORTFOLIO];
    acc.activePortfolio = DEFAULT_PORTFOLIO.id;
    await users.updateOne({ userId }, { $set: { portfolios: acc.portfolios, activePortfolio: acc.activePortfolio } });
    await db.collection("orders").updateMany({ userId, portfolioId: { $exists: false } },
                                             { $set: { portfolioId: DEFAULT_PORTFOLIO.id } });
  }
  if (!acc.portfolios.some((p) => p.id === acc.activePortfolio)) acc.activePortfolio = acc.portfolios[0].id;
  return acc;
}

/** Orders of one portfolio, newest first. */
export async function getOrders(userId, portfolioId) {
  const db = await getDb();
  const orders = await db.collection("orders").find({ userId, portfolioId }).sort({ timestamp: -1 }).toArray();
  return orders.map(({ _id, ...o }) => ({ ...o, id: String(_id), timestamp: new Date(o.timestamp).getTime(),
                                         priceTime: o.priceTime ? new Date(o.priceTime).getTime() : null }));
}

/** Shares of `symbol` currently held in one portfolio (buys - sells). */
export async function heldQty(userId, portfolioId, symbol) {
  const db = await getDb();
  const [r] = await db.collection("orders").aggregate([
    { $match: { userId, portfolioId, symbol } },
    { $group: { _id: null, q: { $sum: { $cond: [{ $eq: ["$side", "BUY"] }, "$qty", { $multiply: ["$qty", -1] }] } } } },
  ]).toArray();
  return r?.q ?? 0;
}

export { checkHistory } from "./history";
