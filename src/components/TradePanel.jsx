"use client";
import { useState } from "react";
import CountUp from "./CountUp";
import { placeOrder, usePortfolioState, computeHoldings } from "@/lib/store";
import PortfolioSwitcher from "./PortfolioSwitcher";
import { money } from "@/lib/format";

export default function TradePanel({ quote }) {
  const state = usePortfolioState();
  const [side, setSide] = useState("BUY");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const held = computeHoldings(state.orders).holdings.find((h) => h.symbol === quote?.symbol)?.qty ?? 0;
  const price = quote?.price;
  const cur = quote?.currency || "INR";
  const n = Number(qty) || 0;
  const total = n * (price || 0);
  // can't sell shares you don't hold, or more than you hold
  const tooMany = side === "SELL" && n > held;

  async function submit() {
    setBusy(true);
    const res = await placeOrder({ symbol: quote.symbol, side, qty: n });
    setBusy(false);
    setMsg(res.ok
      ? { ok: true, text: `${side === "BUY" ? "Bought" : "Sold"} ${n} × ${quote.symbol} at ${money(res.order.price, cur)}` }
      : { ok: false, text: res.error });
    if (res.ok) setQty(1);
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 grid grid-cols-2 rounded-md bg-gray-100 p-1 text-sm font-medium">
        {["BUY", "SELL"].map((s) => (
          <button key={s} onClick={() => { setSide(s); setMsg(null); }}
            className={`rounded py-1.5 ${side === s ? (s === "BUY" ? "bg-green-600 text-white" : "bg-red-600 text-white") : "text-gray-600"}`}>
            {s === "BUY" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>

      <label className="text-xs text-gray-500">Quantity</label>
      <input type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)}
        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
      {side === "SELL" && (
        <div className="mt-1 flex justify-between text-xs text-gray-500">
          <span>You hold: {held}</span>
          <button className="text-blue-600" onClick={() => setQty(held)}>Max</button>
        </div>
      )}

      <div className="mt-3"><PortfolioSwitcher compact /></div>
      <dl className="my-4 space-y-1 text-sm">
        <div className="flex justify-between"><dt className="text-gray-500">Market price</dt><dd><CountUp to={price} format={(x) => money(x, cur)} /></dd></div>
        <div className="flex justify-between font-medium"><dt>Estimated value</dt><dd><CountUp to={total} format={(x) => money(x, cur)} /></dd></div>
      </dl>

      <button onClick={submit} disabled={!price || n < 1 || busy || tooMany}
        className={`w-full rounded-md py-2 text-sm font-semibold text-white disabled:opacity-40 ${side === "BUY" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
        {busy ? "Placing order…" : `${side === "BUY" ? "Buy" : "Sell"} ${quote?.symbol}`}
      </button>
      {tooMany && !msg && (
        <p className="mt-3 text-sm text-red-600">
          {held === 0 ? `You don't hold any ${quote?.symbol} shares in this portfolio.` : `You only hold ${held} shares.`}
        </p>
      )}
      {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      <p className="mt-3 text-xs text-gray-400">Simulated market order at the live price. No real money.</p>
    </div>
  );
}
