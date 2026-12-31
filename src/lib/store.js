"use client";
// Portfolio state for the browser.
//   Signed in -> data comes from the APIs (MongoDB).
//   Guest     -> data lives in this browser's localStorage, no backend calls.
// Holdings are DERIVED from the order list, so they always match the order history.
import { useSyncExternalStore } from "react";
import { checkHistory } from "./history";
import { limitsMap, parseLimits } from "./limits";

const LS_KEY = "stocksim-guest";
const DEFAULT_PORTFOLIO = { id: "default", name: "Portfolio 1" };
// `orders` is always the ACTIVE portfolio's orders, so every page is scoped to it.
const EMPTY = { loading: true, guest: false, orders: [], watchlist: [], limits: {},
                portfolios: [DEFAULT_PORTFOLIO], activePortfolio: DEFAULT_PORTFOLIO.id };
let state = EMPTY;
let started = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

// ---- guest storage ----
// localStorage[LS_KEY] = { portfolios: [{id, name}], active, orders: [...all portfolios, each with
// portfolioId], watchlist }. Older data ({ orders, watchlist } only) is upgraded on read: its
// orders go into "Portfolio 1", so nothing is lost.
// limits = [{ portfolioId, symbol, low, high }]: optional stop loss (low) / target (high) per stock.
function readGuest() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch { /* corrupt -> start fresh */ }
  const portfolios = raw.portfolios?.length ? raw.portfolios : [DEFAULT_PORTFOLIO];
  const active = portfolios.some((p) => p.id === raw.active) ? raw.active : portfolios[0].id;
  const orders = (raw.orders || []).map((o) => (o.portfolioId ? o : { ...o, portfolioId: DEFAULT_PORTFOLIO.id }));
  return { portfolios, active, orders, watchlist: raw.watchlist || [], limits: raw.limits || [] };
}
/** What the UI sees for guest data: only the active portfolio's orders. */
function guestView(raw) {
  return { portfolios: raw.portfolios, activePortfolio: raw.active, watchlist: raw.watchlist,
           limits: limitsMap(raw.limits, raw.active), orders: raw.orders.filter((o) => o.portfolioId === raw.active), loading: false, guest: true };
}
function writeGuest(raw) {
  localStorage.setItem(LS_KEY, JSON.stringify(raw));
  state = guestView(raw);
  emit();
}
/** Replace the active portfolio's orders in the guest data. */
const withActiveOrders = (raw, orders) =>
  ({ ...raw, orders: [...raw.orders.filter((o) => o.portfolioId !== raw.active), ...orders] });

/** Re-load the portfolio: from the server if signed in, else from localStorage. */
export async function refreshPortfolio() {
  try {
    const r = await fetch("/api/portfolio", { cache: "no-store" });
    // Signed in -> account data. Anything else (not signed in, sign-in disabled, server
    // error) -> guest mode, which only needs localStorage and the public price APIs.
    state = r.ok ? { limits: {}, ...(await r.json()), loading: false, guest: false } : guestView(readGuest());
  } catch {
    state = guestView(readGuest());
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
  const realizedProfit = {}, realizedLoss = {}; // the same, split into winning and losing sales (both positive)
  for (const o of [...orders].sort((a, b) => a.timestamp - b.timestamp)) {
    const h = (map[o.symbol] ??= { symbol: o.symbol, name: o.name, currency: o.currency, qty: 0, invested: 0 });
    if (o.side === "BUY") {
      h.qty += o.qty;
      h.invested += o.qty * o.price;
    } else {
      const avg = h.qty ? h.invested / h.qty : 0;
      const cur = o.currency || "INR";
      const gain = (o.price - avg) * o.qty;
      realized[cur] = (realized[cur] || 0) + gain;
      const side = gain >= 0 ? realizedProfit : realizedLoss;
      side[cur] = (side[cur] || 0) + Math.abs(gain);
      h.invested -= avg * o.qty;
      h.qty -= o.qty;
    }
  }
  const holdings = Object.values(map).filter((h) => h.qty > 0).map((h) => ({ ...h, avgPrice: h.invested / h.qty }));
  return { holdings, realized, realizedProfit, realizedLoss };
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
  const raw = readGuest();
  const order = { id: crypto.randomUUID(), portfolioId: raw.active, symbol, name: q.name, currency: q.currency,
                  side, qty, price: q.price, value: q.price * qty, timestamp: Date.now() };
  writeGuest({ ...raw, orders: [order, ...raw.orders] });
  return { ok: true, order };
}

export async function toggleWatch(symbol) {
  if (!state.guest) return post("/api/watchlist", { symbol });
  const w = state.watchlist.includes(symbol) ? state.watchlist.filter((s) => s !== symbol) : [...state.watchlist, symbol];
  writeGuest({ ...readGuest(), watchlist: w });
  return { ok: true };
}

/** Save (or, with both blank, clear) the stop loss / target of a stock in the active portfolio. */
export async function setLimits(symbol, low, high) {
  const v = parseLimits(low, high);
  if (v.error) return fail(v.error);
  if (!state.guest) return post("/api/limits", { symbol, low: v.low, high: v.high });
  const raw = readGuest();
  const rest = raw.limits.filter((l) => !(l.portfolioId === raw.active && l.symbol === symbol));
  const add = v.low == null && v.high == null ? [] : [{ portfolioId: raw.active, symbol, low: v.low, high: v.high }];
  writeGuest({ ...raw, limits: [...rest, ...add] });
  return { ok: true };
}

/** Reset: clears the active portfolio's orders. With all = true: complete reset (every
 *  portfolio, extra portfolios and the watchlist), leaving one empty "Portfolio 1". */
export async function resetPortfolio(all = false) {
  if (!state.guest) return post("/api/portfolio/reset", { all });
  const raw = readGuest();
  writeGuest(all ? { portfolios: [DEFAULT_PORTFOLIO], active: DEFAULT_PORTFOLIO.id, orders: [], watchlist: [], limits: [] }
                 : { ...withActiveOrders(raw, []), limits: raw.limits.filter((l) => l.portfolioId !== raw.active) });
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
  writeGuest(withActiveOrders(readGuest(), orders));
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
  writeGuest(withActiveOrders(readGuest(), orders));
  return { ok: true };
}

// ---- portfolios ----
async function send(method, body) {
  const r = await fetch("/api/portfolios", { method, headers: { "Content-Type": "application/json" },
                                              body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.ok) await refreshPortfolio();
  return r.ok ? { ok: true, ...j } : fail(j.error || "Something went wrong");
}
const nameTaken = (raw, name, exceptId) =>
  raw.portfolios.some((p) => p.id !== exceptId && p.name.toLowerCase() === name.toLowerCase());

/** Create a portfolio and switch to it. */
export async function createPortfolio(name) {
  name = String(name || "").trim().slice(0, 40);
  if (!state.guest) return send("POST", { name });
  const raw = readGuest();
  name ||= `Portfolio ${raw.portfolios.length + 1}`;
  if (nameTaken(raw, name)) return fail("A portfolio with this name already exists.");
  const p = { id: crypto.randomUUID(), name };
  writeGuest({ ...raw, portfolios: [...raw.portfolios, p], active: p.id });
  return { ok: true, portfolio: p };
}

/** Make a portfolio the active one (all pages then show and trade in it). */
export async function switchPortfolio(id) {
  if (!state.guest) return send("PATCH", { id, active: true });
  const raw = readGuest();
  if (!raw.portfolios.some((p) => p.id === id)) return fail("Portfolio not found.");
  writeGuest({ ...raw, active: id });
  return { ok: true };
}

export async function renamePortfolio(id, name) {
  name = String(name || "").trim().slice(0, 40);
  if (!name) return fail("Name can't be empty.");
  if (!state.guest) return send("PATCH", { id, name });
  const raw = readGuest();
  if (nameTaken(raw, name, id)) return fail("A portfolio with this name already exists.");
  writeGuest({ ...raw, portfolios: raw.portfolios.map((p) => (p.id === id ? { ...p, name } : p)) });
  return { ok: true };
}

/** Delete a portfolio and its orders (the last portfolio can't be deleted). */
export async function deletePortfolio(id) {
  if (!state.guest) return send("DELETE", { id });
  const raw = readGuest();
  if (raw.portfolios.length === 1) return fail("You need at least one portfolio.");
  const portfolios = raw.portfolios.filter((p) => p.id !== id);
  writeGuest({ ...raw, portfolios, active: raw.active === id ? portfolios[0].id : raw.active,
               orders: raw.orders.filter((o) => o.portfolioId !== id),
               limits: raw.limits.filter((l) => l.portfolioId !== id) });
  return { ok: true };
}
