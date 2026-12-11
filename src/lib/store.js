"use client";
// Portfolio state for the browser.
//   Signed in -> data comes from the APIs (MongoDB).
//   Guest     -> data lives in this browser's localStorage, no backend calls.
// Holdings are DERIVED from the order list, so they always match the order history.
import { useSyncExternalStore } from "react";
import { checkHistory } from "./history";

const LS_KEY = "stocksim-guest";
const EMPTY = { loading: true, guest: false, orders: [], watchlist: [] };
let state = EMPTY;
let started = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

// ---- guest storage ----
function readGuest() {
  try { return { orders: [], watchlist: [], ...JSON.parse(localStorage.getItem(LS_KEY)) }; }
  catch { return { orders: [], watchlist: [] }; }
}
function writeGuest(data) {
  localStorage.setItem(LS_KEY, JSON.stringify({ orders: data.orders, watchlist: data.watchlist }));
  state = { ...data, loading: false, guest: true };
  emit();
}

/** Re-load the portfolio: from the server if signed in, else from localStorage. */
export async function refreshPortfolio() {
  try {
    const r = await fetch("/api/portfolio", { cache: "no-store" });
    // Signed in -> account data. Anything else (not signed in, sign-in disabled, server
    // error) -> guest mode, which only needs localStorage and the public price APIs.
    state = r.ok ? { ...(await r.json()), loading: false, guest: false } : { ...readGuest(), loading: false, guest: true };
  } catch {
    state = { ...readGuest(), loading: false, guest: true };
  }
  emit();
}

function subscribe(l) {
  listeners.add(l);
  if (!started) {
    started = true;
    refreshPortfolio();
    // keep guest tabs in sync
    window.addEventListener("storage", (e) => { if (e.key === LS_KEY && state.guest) refreshPortfolio(); });
  }
  return () => listeners.delete(l);
}
export function usePortfolioState() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

/** Holdings from orders (average-cost method). */
export function computeHoldings(orders) {
  const map = {};
  const realized = {}; // per currency, e.g. { INR: 1200, USD: -35 }
  for (const o of [...orders].sort((a, b) => a.timestamp - b.timestamp)) {
    const h = (map[o.symbol] ??= { symbol: o.symbol, name: o.name, currency: o.currency, qty: 0, invested: 0 });
    if (o.side === "BUY") {
      h.qty += o.qty;
      h.invested += o.qty * o.price;
    } else {
      const avg = h.qty ? h.invested / h.qty : 0;
      const cur = o.currency || "INR";
      realized[cur] = (realized[cur] || 0) + (o.price - avg) * o.qty;
      h.invested -= avg * o.qty;
      h.qty -= o.qty;
    }
  }
  const holdings = Object.values(map).filter((h) => h.qty > 0).map((h) => ({ ...h, avgPrice: h.invested / h.qty }));
  return { holdings, realized };
}

async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
                               body: JSON.stringify(body ?? {}) });
  const j = await r.json().catch(() => ({}));
  await refreshPortfolio();
  return r.ok ? { ok: true, ...j } : { ok: false, error: j.error || "Something went wrong" };
}

const fail = (error) => ({ ok: false, error });

/** Simulated market order at the live price. Returns { ok, error?, order? } */
export async function placeOrder({ symbol, side, qty }) {
  if (!state.guest) return post("/api/orders", { symbol, side, qty: Number(qty) });

  qty = Number(qty);
  if (!Number.isInteger(qty) || qty < 1) return fail("Quantity must be a whole number of 1 or more.");
  const j = await fetch(`/api/quote?symbols=${encodeURIComponent(symbol)}`).then((r) => r.json()).catch(() => ({}));
  const q = j.quotes?.[symbol];
  if (!q?.price) return fail("No live price available for this stock.");
  if (side === "SELL") {
    const held = computeHoldings(state.orders).holdings.find((h) => h.symbol === symbol)?.qty ?? 0;
    if (qty > held) return fail(`You only hold ${held} shares of ${symbol}.`);
  }
  const order = { id: crypto.randomUUID(), symbol, name: q.name, currency: q.currency, side, qty,
                  price: q.price, value: q.price * qty, timestamp: Date.now() };
  writeGuest({ ...state, orders: [order, ...state.orders] });
  return { ok: true, order };
}

export async function toggleWatch(symbol) {
  if (!state.guest) return post("/api/watchlist", { symbol });
  const w = state.watchlist.includes(symbol) ? state.watchlist.filter((s) => s !== symbol) : [...state.watchlist, symbol];
  writeGuest({ ...state, watchlist: w });
  return { ok: true };
}

/** Reset: clears orders. With all = true it also clears the watchlist (complete reset). */
export async function resetPortfolio(all = false) {
  if (!state.guest) return post("/api/portfolio/reset", { all });
  writeGuest({ ...state, orders: [], watchlist: all ? [] : state.watchlist });
  return { ok: true };
}

/** Edit an order's date/time and quantity; it is re-priced at the market price of that moment. */
export async function editOrder(id, localDateTime, qty) {
  const iso = new Date(localDateTime).toISOString(); // browser local time -> UTC
  if (!state.guest) {
    const r = await fetch(`/api/orders/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timestamp: iso, qty: Number(qty) }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) await refreshPortfolio();
    return r.ok ? { ok: true, ...j } : fail(j.error || "Could not update the order");
  }

  qty = Number(qty);
  if (!Number.isInteger(qty) || qty < 1) return fail("Quantity must be a whole number of 1 or more.");
  const order = state.orders.find((o) => o.id === id);
  if (!order) return fail("Order not found.");
  const r = await fetch(`/api/price-at?symbol=${encodeURIComponent(order.symbol)}&time=${encodeURIComponent(iso)}`);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return fail(j.error || "Could not get the historical price");

  const updated = { ...order, timestamp: new Date(iso).getTime(), qty, price: j.price, value: j.price * qty,
                    priceTime: j.priceTime, edited: true };
  const orders = state.orders.map((o) => (o.id === id ? updated : o)).sort((a, b) => b.timestamp - a.timestamp);
  const check = checkHistory(orders);
  if (check.error) return fail(check.error);
  writeGuest({ ...state, orders });
  return { ok: true, price: j.price, priceTime: j.priceTime, oldPrice: order.price };
}

/** Delete an order; P&L is recalculated from the remaining orders. */
export async function deleteOrder(id) {
  if (!state.guest) {
    const r = await fetch(`/api/orders/${id}`, { method: "DELETE" });
    const j = await r.json().catch(() => ({}));
    if (r.ok) await refreshPortfolio();
    return r.ok ? { ok: true } : fail(j.error || "Could not delete the order");
  }
  const orders = state.orders.filter((o) => o.id !== id);
  const check = checkHistory(orders);
  if (check.error) return fail(`Can't delete: ${check.error}`);
  writeGuest({ ...state, orders });
  return { ok: true };
}
