"use client";
import Link from "next/link";
import CountUp from "./CountUp";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuotes } from "@/lib/hooks";
import { money, pct, pnlColor, signedMoney, dateTime } from "@/lib/format";
import { usePortfolioState, computeHoldings } from "@/lib/store";
import { toggleWatchlist } from "@/lib/watchlist";
import PriceChart from "./PriceChart";
import TradePanel from "./TradePanel";
import StockDetails from "./StockDetails";
import MarketBadge from "./MarketBadge";
import LimitsForm, { LimitBadge, LimitBar } from "./LimitsForm";
import { limitHit } from "@/lib/limits";

export default function StockView() {
  const symbol = decodeURIComponent(useParams().symbol).toUpperCase();
  const { quotes, missing, error, updatedAt } = useQuotes([symbol]);
  const q = quotes[symbol];
  const state = usePortfolioState();
  const h = computeHoldings(state.orders).holdings.find((x) => x.symbol === symbol);
  // purchase dates: every buy of this stock in the active portfolio, oldest first
  const buys = state.orders.filter((o) => o.symbol === symbol && o.side === "BUY").sort((a, b) => a.timestamp - b.timestamp);
  const watched = state.watchlist.includes(symbol);
  const [period, setPeriod] = useState({ range: "1D", startPrice: null });
  const [hoverPrice, setHoverPrice] = useState(null); // price under the cursor on the chart

  useEffect(() => {
    if (q?.name) document.title = `${q.name} | Backfolio`;
  }, [q?.name]);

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
  const lim = state.limits?.[symbol];
  const hit = h ? limitHit(q.price, lim) : null; // only for a stock you hold

  // change over the period selected on the chart (1D uses the official day change)
  const LABELS = { "1D": "today", "1W": "past week", "1M": "past month", "6M": "past 6 months",
                   "1Y": "past year", "5Y": "past 5 years" };
  const isDay = period.range === "1D" || period.startPrice == null;
  // while hovering the chart, the heading shows that point's price and its move from the same base
  const hovering = hoverPrice != null;
  const price = hoverPrice ?? q.price;
  const base = isDay ? q.previousClose : period.startPrice;
  const moveAbs = isDay && !hovering ? q.change : price - base;
  const movePct = isDay && !hovering ? q.changePercent : (moveAbs / base) * 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-start gap-2 sm:items-center">
            <h1 className="min-w-0 flex-1 wrap-break-word text-xl font-semibold">{q.name}</h1>
            <MarketBadge state={q.marketState} />
          </div>
          <p className="text-sm text-gray-500">{q.symbol} · {q.exchange}</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-semibold"><CountUp to={price} format={(x) => money(x, cur)} /><LimitBadge hit={hit} /></p>
          <p className={`text-sm font-medium ${pnlColor(moveAbs)}`}>
            <CountUp to={moveAbs} format={(x) => signedMoney(x, cur)} /> (<CountUp to={movePct} format={pct} />) {!hovering || isDay ? LABELS[period.range] ?? "today" : ""}
          </p>
          {!isDay && (
            <p className="text-xs text-gray-500">
              from {money(period.startPrice, cur)} · today <CountUp to={q.change} format={(x) => signedMoney(x, cur)} /> (<CountUp to={q.changePercent} format={pct} />)
            </p>
          )}
        </div>
        <div className="text-right">
          <button onClick={() => toggleWatchlist(symbol, watched)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
            {watched ? "★ Watching" : "☆ Add to watchlist"}
          </button>
          {updatedAt && <p className="mt-1 text-xs text-gray-400">Updated {updatedAt.toLocaleTimeString()}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <PriceChart symbol={symbol} livePrice={q.price} onRangeData={setPeriod} onHover={setHoverPrice} />
          <StockDetails q={q} />
        </div>
        <div className="min-w-0 space-y-4">
          <div className="w-full rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-sm">
            <a
              href="https://numerate-stocks.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full font-medium text-blue-500 hover:text-blue-700 hover:underline"
              aria-label="Open Numerate profit calculator in a new tab"
            >
              Planning your next trade? Check profit, tax and future value with
              Numerate ↗
            </a>
          </div>
          <TradePanel quote={q} />
          {h && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm">
              <h2 className="mb-2 font-semibold">Your position</h2>
              <div className="flex justify-between"><span className="text-gray-500">Shares</span><span>{h.qty}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Avg price</span><span>{money(h.avgPrice, cur)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Invested</span><span>{money(h.invested, cur)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Current value</span><span><CountUp to={q.price * h.qty} format={(x) => money(x, cur)} /></span></div>
              <div className={`flex justify-between font-medium ${pnlColor(hPnl)}`}>
                <span>P&amp;L</span><span><CountUp to={hPnl} format={(x) => signedMoney(x, cur)} /> (<CountUp to={(hPnl / h.invested) * 100} format={pct} />)</span>
              </div>
              {lim && <div className="mt-3"><LimitBar price={q.price} limits={lim} /></div>}
              <LimitsForm key={`${state.activePortfolio}:${symbol}`} symbol={symbol} saved={lim} currency={cur} price={q.price} />
              {buys.length > 0 && (
                <div className="mt-3 border-t border-gray-100 pt-2">
                  <p className="mb-1 text-xs font-medium text-gray-500">
                    {buys.length === 1 ? "Purchased on" : `Purchased in ${buys.length} buys`}
                  </p>
                  <ul className="space-y-0.5 text-xs">
                    {buys.map((b) => (
                      <li key={b.id} className="flex justify-between gap-2">
                        <span className="text-gray-700">{dateTime(b.timestamp)}</span>
                        <span className="text-gray-500">{b.qty} × {money(b.price, cur)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
