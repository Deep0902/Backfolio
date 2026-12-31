"use client";
import { useState } from "react";
import CountUp from "./CountUp";
import { placeOrder, usePortfolioState, computeHoldings } from "@/lib/store";
import PortfolioSwitcher from "./PortfolioSwitcher";
import RubberSegment from "./ui/RubberSegment";
import { money } from "@/lib/format";
import { toast } from "@/lib/toast";

export default function TradePanel({ quote }) {
  const state = usePortfolioState();
  const [side, setSide] = useState("BUY");
  const [qty, setQty] = useState(1);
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
    if (!res.ok) { toast.error("Order not placed", res.error); return; }
    const { price: paid } = res.order;
    toast(`${side === "BUY" ? "Bought" : "Sold"} ${n} × ${quote.symbol}`, `At ${money(paid, cur)} · total ${money(paid * n, cur)}`);
    setQty(1);
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <RubberSegment items={[{ value: "BUY", label: "Buy" }, { value: "SELL", label: "Sell" }]} value={side} onChange={setSide}
        aria-label="Buy or sell" className="mb-4 w-full" radius={10} trackColor="var(--color-gray-100)" textColor="var(--color-gray-900)"
        thumbColor={side === "BUY" ? "var(--color-green-600)" : "var(--color-red-600)"} activeTextColor="#ffffff" />

      {/* one fixed line, so switching between Buy and Sell doesn't move anything */}
      <div className="flex h-4 items-center gap-1.5 text-xs text-gray-500">
        <label htmlFor="trade-qty">Quantity</label>
        {held > 0 && <span>· You hold {held}</span>}
        {held > 0 && side === "SELL" && <button className="ml-auto cursor-pointer font-medium text-blue-600" onClick={() => setQty(held)}>Max</button>}
      </div>
      <input id="trade-qty" type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)}
        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />

      <div className="mt-3"><PortfolioSwitcher compact /></div>
      <dl className="my-4 space-y-1 text-sm">
        <div className="flex justify-between"><dt className="text-gray-500">Market price</dt><dd><CountUp to={price} format={(x) => money(x, cur)} /></dd></div>
        <div className="flex justify-between font-medium"><dt>Estimated value</dt><dd><CountUp to={total} format={(x) => money(x, cur)} /></dd></div>
      </dl>

      <button onClick={submit} disabled={!price || n < 1 || busy || tooMany}
        className={`w-full rounded-md py-2 text-sm font-semibold text-white disabled:opacity-40 ${side === "BUY" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
        {busy ? "Placing order…" : `${side === "BUY" ? "Buy" : "Sell"} ${quote?.symbol}`}
      </button>
      {/* the warning takes the place of the note, for the same reason */}
      <p role="status" className={`mt-3 text-xs ${tooMany ? "text-red-600" : "text-gray-400"}`}>
        {!tooMany ? "Simulated market order at the live price. No real money."
          : held === 0 ? `You don't hold any ${quote?.symbol} in this portfolio.` : `You only hold ${held} shares.`}
      </p>
    </div>
  );
}
