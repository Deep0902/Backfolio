"use client";
import { useState } from "react";
import Link from "next/link";
import GuestWelcome from "./GuestWelcome";
import PortfolioSwitcher from "./PortfolioSwitcher";
import CountUp from "./CountUp";
import PortfolioMeter from "./PortfolioMeter";
import { useQuotes } from "@/lib/hooks";
import { usePortfolioState, computeHoldings, resetPortfolio } from "@/lib/store";
import { toggleWatchlist } from "@/lib/watchlist";
import { money, pct, pnlColor, signedMoney } from "@/lib/format";
import { limitHit, limitScale } from "@/lib/limits";
import { openDialog } from "@/lib/dialog";
import { toast } from "@/lib/toast";
import { LimitBadge, LimitBar } from "./LimitsForm";

// One line per currency, e.g. "+₹1,200.00" and "-$35.00". Amounts in different currencies
// are never added together.
// live = the value changes with the 5-second price refresh, so it animates (CountUp)
function PerCurrency({ label, amounts, signed = false, colored = false, extra, live = false }) {
  const curs = Object.keys(amounts);
  if (!curs.length) curs.push("INR");
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-xs text-gray-500">{label}</p>
      {curs.map((c) => {
        const v = amounts[c] ?? 0;
        return (
          <p key={c} className={`mt-1 text-lg font-semibold ${colored ? pnlColor(v) : ""}`}>
            <span className="whitespace-nowrap">
              {live ? <CountUp to={v} format={(x) => (signed ? signedMoney(x, c) : money(x, c))} />
                    : signed ? signedMoney(v, c) : money(v, c)}
            </span>
            {extra && <>{" "}<span className="whitespace-nowrap text-sm font-normal">{extra(c)}</span></>}
            {curs.length > 1 && <span className="ml-1 text-xs font-normal text-gray-400">{c}</span>}
          </p>
        );
      })}
    </div>
  );
}

// sum a field of the rows per currency
function sumBy(rows, fn) {
  const out = {};
  for (const r of rows) {
    const c = r.currency || "INR";
    out[c] = (out[c] || 0) + (fn(r) ?? 0);
  }
  return out;
}

// Today's P&L for one stock, counting only what happened today:
//   value now − (shares held before today × yesterday's close) − today's buys + today's sells
// So shares bought today only count from their buy price, not from yesterday's close.
// Returns { pnl, base }: base = what the position was worth at the start of the day
// (yesterday's close) plus today's buys, so pnl / base is today's % move.
function todayPnl(symbol, orders, quote) {
  if (quote?.price == null || quote.previousClose == null) return { pnl: null, base: null };
  const startOfDay = new Date().setHours(0, 0, 0, 0);
  let heldBefore = 0, heldNow = 0, todayFlow = 0, todayBuys = 0;
  for (const o of orders) {
    if (o.symbol !== symbol) continue;
    const q = o.side === "BUY" ? o.qty : -o.qty;
    heldNow += q;
    if (o.timestamp < startOfDay) heldBefore += q;
    else {
      todayFlow += o.side === "BUY" ? -o.value : o.value;
      if (o.side === "BUY") todayBuys += o.value;
    }
  }
  return {
    pnl: heldNow * quote.price - heldBefore * quote.previousClose + todayFlow,
    base: heldBefore * quote.previousClose + todayBuys,
  };
}

export default function Dashboard({ headingLevel = "h1" }) {
  const Heading = headingLevel;
  const [sort, setSort] = useState({ key: "stock", direction: "asc" });
  const state = usePortfolioState();
  const { holdings, realized, realizedProfit, realizedLoss } = computeHoldings(state.orders);
  const { quotes, updatedAt } = useQuotes([...holdings.map((h) => h.symbol), ...state.watchlist]);

  const rows = holdings.map((h) => {
    const price = quotes[h.symbol]?.price;
    const value = price != null ? price * h.qty : null;
    const pnl = value != null ? value - h.invested : null;
    const day = todayPnl(h.symbol, state.orders, quotes[h.symbol]);
    const limits = state.limits?.[h.symbol];
    return { ...h, price, value, pnl, dayPnl: day.pnl, dayBase: day.base, limits, hit: limitHit(price, limits), scale: limitScale(price, limits) };
  });
  // every total is kept per currency
  const invested = sumBy(rows, (r) => r.invested);
  const current = sumBy(rows, (r) => r.value ?? r.invested);
  const unrealized = sumBy(rows, (r) => (r.value ?? r.invested) - r.invested);
  const dayPnl = sumBy(rows, (r) => r.dayPnl);
  const dayBase = sumBy(rows, (r) => (r.dayPnl != null ? r.dayBase : null));
  // everything the "Overall P&L" card shows, per currency
  const gains = sumBy(rows, (r) => Math.max(r.pnl ?? 0, 0));
  const losses = sumBy(rows, (r) => Math.max(-(r.pnl ?? 0), 0));
  const summaries = {};
  for (const c of new Set([...Object.keys(invested), ...Object.keys(realized)])) summaries[c] = summary(c);
  if (!Object.keys(summaries).length) summaries.INR = summary("INR");
  function summary(c) {
    const part = { realizedProfit: realizedProfit[c] || 0, realizedLoss: realizedLoss[c] || 0,
                   unrealizedProfit: gains[c] || 0, unrealizedLoss: losses[c] || 0 };
    const net = (realized[c] || 0) + (unrealized[c] || 0);
    return { ...part, net, invested: invested[c] || 0, realized: realized[c] || 0, unrealized: unrealized[c] || 0,
             profit: part.realizedProfit + part.unrealizedProfit, loss: part.realizedLoss + part.unrealizedLoss };
  }

  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  const sortValues = {
    stock: (r) => r.name || r.symbol,
    qty: (r) => r.qty,
    avgPrice: (r) => r.avgPrice,
    invested: (r) => r.invested,
    currentValue: (r) => r.value,
    pnl: (r) => r.pnl,
    dayPnl: (r) => r.dayPnl,
  };
  const sortedRows = [...rows].sort((a, b) => {
    const av = sortValues[sort.key](a);
    const bv = sortValues[sort.key](b);
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    const comparison = typeof av === "string" ? av.localeCompare(bv) : av - bv;
    return sort.direction === "asc" ? comparison : -comparison;
  });

  const activeName = state.portfolios.find((p) => p.id === state.activePortfolio)?.name;
  const reset = () => openDialog({
    title: `Reset "${activeName}"?`,
    description: "Its holdings and orders will be cleared. Other portfolios and your watchlist are kept.",
    confirmLabel: "Reset", danger: true,
    onConfirm: async () => {
      const res = await resetPortfolio();
      if (res.ok) toast("Portfolio reset", `"${activeName}" is empty again.`);
      return res;
    },
  });
  const resetAll = () => openDialog({
    title: "Reset everything?",
    description: "All portfolios, their holdings and orders, and your watchlist will be deleted, leaving one empty Portfolio 1. This can't be undone.",
    confirmLabel: "Reset everything", danger: true,
    onConfirm: async () => {
      const res = await resetPortfolio(true);
      if (res.ok) toast("Everything reset", "You have one empty portfolio.");
      return res;
    },
  });
  if (state.loading) return <p className="py-20 text-center text-gray-500">Loading portfolio…</p>;

  return (
    <div className="space-y-6">
      <GuestWelcome page="portfolio" show={state.guest && !state.loading} icon="📈"
        title="Welcome to your portfolio"
        intro="Practise trading with live prices. No real money involved."
        points={[
          ["🔍", "Search any stock at the top to see its chart and buy or sell."],
          ["💼", "Your holdings and profit or loss appear here, updated live."],
          ["⭐", "Add stocks to your watchlist to keep an eye on them."],
          ["🎯", "Set an optional stop loss and target on a stock you hold. The row shades towards red or green as the price gets closer to one."],
          ["💾", "Everything is saved in this browser."],
        ]} />
      {/* Phone: "Portfolio" + buttons on one line, live status below. sm+: all on one line. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Heading className="mr-auto text-xl font-semibold">Portfolio</Heading>
        {(updatedAt || state.error) && (
          <p className="order-last w-full whitespace-nowrap text-xs text-gray-400 sm:order-0 sm:w-auto">
            {updatedAt && <>Live · updated {updatedAt.toLocaleTimeString()}</>}
            {state.error && <span className="ml-2 text-red-600">{state.error}</span>}
          </p>
        )}
        <div className="flex shrink-0 items-center gap-2 text-xs">
          <button onClick={reset} className="whitespace-nowrap rounded border border-gray-300 px-2 py-1 text-gray-600 hover:bg-gray-50">Reset</button>
          <button onClick={resetAll} className="whitespace-nowrap rounded border border-red-300 px-2 py-1 text-red-600 hover:bg-red-50">Reset everything</button>
        </div>
      </div>
      <PortfolioSwitcher />

      {/* {state.guest && (
        <p className="rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-800">
          You're trading as a guest. Your data is saved in this browser only.{" "}
          <Link href="/login" className="font-medium underline">Sign in</Link> to save it to your account.
        </p>
      )} */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <PerCurrency label="Total invested" amounts={invested} />
        <PerCurrency label="Current value" amounts={current} live />
        <PerCurrency label="Unrealised P&L" amounts={unrealized} signed colored live
          extra={(c) => <>(<CountUp to={invested[c] ? (unrealized[c] / invested[c]) * 100 : 0} format={pct} />)</>} />
        <PerCurrency label="Today's P&L" amounts={dayPnl} signed colored live
          extra={(c) => <>(<CountUp to={dayBase[c] ? (dayPnl[c] / dayBase[c]) * 100 : 0} format={pct} />)</>} />
        <PerCurrency label="Realised P&L" amounts={realized} signed colored />
        <PortfolioMeter summaries={summaries} name={activeName}
          unpriced={updatedAt ? rows.filter((r) => r.price == null).length : 0} />
      </div>

      <section className="rounded-lg border border-gray-200 bg-white">
        <h2 className="border-b border-gray-200 px-4 py-3 font-semibold">Holdings</h2>
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500">No holdings yet. Search for a stock above to place your first trade.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs text-gray-500">
                <tr>{[
                  ["stock", "Stock"],
                  ["qty", "Qty"],
                  ["avgPrice", "Avg price"],
                  ["invested", "Invested"],
                  ["currentValue", "Current value"],
                  ["pnl", "P&L"],
                  ["dayPnl", "Day P&L"],
                ].map(([key, label]) =>
                  <th key={key} onClick={() => toggleSort(key)}
                    aria-sort={sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
                    className="cursor-pointer px-4 py-2 font-medium hover:bg-gray-100">
                    {label}{sort.key === key && <span className="ml-1">{sort.direction === "asc" ? "▲" : "▼"}</span>}
                  </th>)}</tr>
              </thead>
              <tbody>
                {sortedRows.map((r) => (
                  // the row and its left edge fade in red towards the stop loss, green towards the target;
                  // --near is the strength: 0% = neutral, 100% = limit hit
                  <tr key={r.symbol} style={{ "--near": `${Math.abs(r.scale ?? 0) * 100}%` }}
                    className={`border-t border-gray-100 transition-colors duration-500 ${r.scale < 0 ? "bg-red-50/(--near)" : r.scale > 0 ? "bg-green-50/(--near)" : ""}`}>
                    <td className={`border-l-4 px-4 py-2 transition-colors duration-500 ${r.scale < 0 ? "border-red-600/(--near)" : r.scale > 0 ? "border-green-600/(--near)" : "border-transparent"}`}>
                      <Link href={`/stock/${encodeURIComponent(r.symbol)}`} className="font-medium text-blue-600 hover:underline">{r.name || r.symbol}</Link>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-black">{r.symbol}<LimitBadge hit={r.hit} /></div>
                      {r.limits && (
                        <div className="w-fit text-xs text-gray-400">
                          {[r.limits.low != null && `SL ${money(r.limits.low, r.currency)}`,
                            r.limits.high != null && `T ${money(r.limits.high, r.currency)}`].filter(Boolean).join(" · ")}
                          <div className="my-1 min-w-32"><LimitBar price={r.price} limits={r.limits} /></div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2">{r.qty}</td>
                    <td className="px-4 py-2">{money(r.avgPrice, r.currency)}</td>
                    {/* <td className="px-4 py-2">{money(r.price, r.currency)}</td> */}
                    <td className="px-4 py-2">{money(r.invested, r.currency)}</td>
                    <td className={`px-4 py-2 font-medium ${pnlColor(r.pnl)}`}><CountUp to={r.value} format={(x) => money(x, r.currency)} /></td>
                    <td className={`px-4 py-2 font-medium ${pnlColor(r.pnl)}`}>
                      <CountUp to={r.pnl} format={(x) => signedMoney(x, r.currency)} />
                      <div className="text-xs"><CountUp to={r.pnl != null ? (r.pnl / r.invested) * 100 : null} format={pct} /></div>
                    </td>
                    <td className={`px-4 py-2 ${pnlColor(r.dayPnl)}`}>
                      <CountUp to={r.dayPnl} format={(x) => signedMoney(x, r.currency)} />
                      <div className="text-xs"><CountUp to={r.dayBase ? (r.dayPnl / r.dayBase) * 100 : null} format={pct} /></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-gray-200 bg-white">
        <h2 className="border-b border-gray-200 px-4 py-3 font-semibold">Watchlist</h2>
        {state.watchlist.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-gray-500">Add stocks with “☆ Add to watchlist” on a stock page.</p>
        ) : (
          <ul>
            {state.watchlist.map((s) => {
              const q = quotes[s];
              return (
                <li key={s} className="flex items-center justify-between border-t border-gray-100 px-4 py-2 text-sm first:border-t-0">
                  <Link href={`/stock/${encodeURIComponent(s)}`} className="font-medium text-blue-600 hover:underline">{s}</Link>
                  <span className="flex items-center gap-4">
                    <CountUp to={q?.price} format={(x) => money(x, q?.currency)} />
                    <span className={`w-16 text-right ${pnlColor(q?.changePercent)}`}><CountUp to={q?.changePercent} format={pct} /></span>
                    <button onClick={() => toggleWatchlist(s, true)} className="text-gray-400 hover:text-red-600" title="Remove">✕</button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
