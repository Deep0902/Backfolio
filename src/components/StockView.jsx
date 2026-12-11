"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuotes } from "@/lib/hooks";
import { money, pct, pnlColor, signedMoney } from "@/lib/format";
import { usePortfolioState, computeHoldings, toggleWatch } from "@/lib/store";
import PriceChart from "./PriceChart";
import TradePanel from "./TradePanel";
import StockDetails from "./StockDetails";
import MarketBadge from "./MarketBadge";

export default function StockView() {
  const symbol = decodeURIComponent(useParams().symbol).toUpperCase();
  const { quotes, missing, error, updatedAt } = useQuotes([symbol]);
  const q = quotes[symbol];
  const state = usePortfolioState();
  const h = computeHoldings(state.orders).holdings.find((x) => x.symbol === symbol);
  const watched = state.watchlist.includes(symbol);
  const [period, setPeriod] = useState({ range: "1D", startPrice: null });

  if (!q && missing.includes(symbol)) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-semibold">Stock &quot;{symbol}&quot; not found</p>
        <p className="mt-1 text-sm text-gray-500">
          Check the symbol or use the search bar above. Indian stocks end in .NS (NSE) or .BO (BSE), e.g. TCS.NS.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm text-blue-600 hover:underline">← Back to portfolio</Link>
      </div>
    );
  }
  if (!q) {
    return <p className="py-20 text-center text-gray-500">{error ? `Could not load ${symbol}.` : `Loading ${symbol}…`}</p>;
  }
  const cur = q.currency || "INR";
  const hPnl = h ? (q.price - h.avgPrice) * h.qty : 0;

  // change over the period selected on the chart (1D uses the official day change)
  const LABELS = { "1D": "today", "1W": "past week", "1M": "past month", "6M": "past 6 months",
                   "1Y": "past year", "5Y": "past 5 years" };
  const isDay = period.range === "1D" || period.startPrice == null;
  const moveAbs = isDay ? q.change : q.price - period.startPrice;
  const movePct = isDay ? q.changePercent : (moveAbs / period.startPrice) * 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">{q.name}</h1>
            <MarketBadge state={q.marketState} />
          </div>
          <p className="text-sm text-gray-500">{q.symbol} · {q.exchange}</p>
          <p className="mt-2 text-3xl font-semibold">{money(q.price, cur)}</p>
          <p className={`text-sm font-medium ${pnlColor(moveAbs)}`}>
            {signedMoney(moveAbs, cur)} ({pct(movePct)}) {LABELS[period.range] ?? "today"}
          </p>
          {!isDay && (
            <p className="text-xs text-gray-500">
              from {money(period.startPrice, cur)} · today {signedMoney(q.change, cur)} ({pct(q.changePercent)})
            </p>
          )}
        </div>
        <div className="text-right">
          <button onClick={() => toggleWatch(symbol)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
            {watched ? "★ Watching" : "☆ Add to watchlist"}
          </button>
          {updatedAt && <p className="mt-1 text-xs text-gray-400">Updated {updatedAt.toLocaleTimeString()}</p>}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <PriceChart symbol={symbol} livePrice={q.price} onRangeData={setPeriod} />
          <StockDetails q={q} />
        </div>
        <div className="space-y-4">
          <TradePanel quote={q} />
          {h && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm">
              <h2 className="mb-2 font-semibold">Your position</h2>
              <div className="flex justify-between"><span className="text-gray-500">Shares</span><span>{h.qty}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Avg price</span><span>{money(h.avgPrice, cur)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Invested</span><span>{money(h.invested, cur)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Current value</span><span>{money(q.price * h.qty, cur)}</span></div>
              <div className={`flex justify-between font-medium ${pnlColor(hPnl)}`}>
                <span>P&amp;L</span><span>{signedMoney(hPnl, cur)} ({pct((hPnl / h.invested) * 100)})</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
