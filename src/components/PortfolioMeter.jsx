"use client";
// "Overall P&L" card with a ring; clicking it opens a compact breakdown.
// Design inspired by React Bits' Context Meter (https://reactbits.dev/micro/context-meter).
import { useEffect, useRef, useState } from "react";
import CountUp from "./CountUp";
import { money, pnlColor, signedMoney } from "@/lib/format";

const TICKS = 36;

/** Ring of small marks: green = profit, red = loss, each split into realised and unrealised.
 *  `focus` lights up only the marks of the row being looked at. */
function Ring({ s, focus, className }) {
  const parts = [
    { size: s.realizedProfit, color: "text-green-600", rows: ["profit", "realized"] },
    { size: s.unrealizedProfit, color: "text-green-600", rows: ["profit", "unrealized"] },
    { size: s.realizedLoss, color: "text-red-600", rows: ["loss", "realized"] },
    { size: s.unrealizedLoss, color: "text-red-600", rows: ["loss", "unrealized"] },
  ];
  const total = s.profit + s.loss;
  const partAt = (i) => {
    let left = ((i + 0.5) / TICKS) * total;
    return parts.find((p) => (left -= p.size) < 0);
  };
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {Array.from({ length: TICKS }, (_, i) => {
        const part = total > 0 ? partAt(i) : null;
        const dim = focus && !part?.rows.includes(focus);
        return <line key={i} x1="20" y1="2" x2="20" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          transform={`rotate(${(i * 360) / TICKS} 20 20)`}
          className={`transition-opacity duration-200 ${part?.color ?? "text-gray-300"} ${dim ? "opacity-20" : ""}`} />;
      })}
    </svg>
  );
}

/** summaries = { INR: { invested, profit, loss, realized, unrealized, ... }, USD: {...} } */
export default function PortfolioMeter({ summaries, name, unpriced = 0 }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(null); // currency chosen in the panel
  const [focus, setFocus] = useState(null);   // row being hovered / tapped
  const box = useRef(null);
  const button = useRef(null);
  const panel = useRef(null);

  // close on a click outside or Escape
  useEffect(() => {
    if (!open) return;
    panel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); // phones: it can open below the screen
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const curs = Object.keys(summaries);
  const cur = curs.includes(picked) ? picked : curs[0];
  const s = summaries[cur];
  const rows = [
    ["profit", "Total profit", s.profit],
    ["loss", "Total loss", -s.loss],
    ["realized", "Realised P&L", s.realized],
    ["unrealized", "Unrealised P&L", s.unrealized],
  ];
  // the card is tinted green in profit and red in loss, so it stands out from the plain cards
  const tint = s.net > 0 ? "border-green-600/50 from-green-600/20 shadow-green-600/20 hover:border-green-600"
    : s.net < 0 ? "border-red-600/50 from-red-600/20 shadow-red-600/20 hover:border-red-600"
    : "border-blue-500/50 from-blue-500/20 shadow-blue-500/20 hover:border-blue-500";
  const biggest = Math.max(...rows.map(([, , v]) => Math.abs(v))) || 1;

  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" aria-expanded={open} aria-controls="portfolio-summary"
        onClick={() => { setOpen(!open); setFocus(null); }}
        className={`flex h-full w-full cursor-pointer flex-col rounded-lg border bg-white bg-linear-to-br to-transparent p-4 text-left shadow-md transition-colors duration-300 ${tint}`}>
        <span className="flex h-4 w-full items-center gap-1.5 text-xs text-gray-600">
          <span className="mr-auto font-semibold">Overall P&amp;L</span>
          <Ring s={s} className="h-6 w-6" />
          <svg viewBox="0 0 24 24" className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
        </span>
        {curs.map((c) => (
          <span key={c} className={`mt-1 block whitespace-nowrap text-lg font-bold ${pnlColor(summaries[c].net)}`}>
            <CountUp to={summaries[c].net} format={(x) => signedMoney(x, c)} />
            {curs.length > 1 && <span className="ml-1 text-xs font-normal text-gray-400">{c}</span>}
          </span>
        ))}
      </button>

      {open && (
        <div ref={panel} id="portfolio-summary" role="group" aria-label="Portfolio summary"
          className="absolute right-0 top-full z-20 mt-2 w-80 scroll-mb-24 sm:scroll-mb-4 max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-200 bg-white p-2 text-sm shadow-lg transition duration-200 starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none">
          <div className="flex items-center gap-3 p-2">
            <Ring s={s} focus={focus} className="h-14 w-14 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-gray-500">{name}</p>
              <p className={`text-lg font-semibold ${pnlColor(s.net)}`}><CountUp key={cur} to={s.net} format={(x) => signedMoney(x, cur)} /></p>
              <p className="text-xs text-gray-500">{money(s.invested, cur)} invested</p>
            </div>
            {curs.length > 1 && (
              <div className="flex self-start rounded-md bg-gray-100 p-0.5 text-xs">
                {curs.map((c) => (
                  <button key={c} type="button" aria-pressed={c === cur} onClick={() => setPicked(c)}
                    className={`cursor-pointer rounded px-1.5 py-0.5 ${c === cur ? "bg-white font-medium" : "text-gray-500"}`}>{c}</button>
                ))}
              </div>
            )}
          </div>
          <div className="rounded-xl bg-gray-50 p-1" onPointerLeave={() => setFocus(null)}>
            {rows.map(([key, label, v]) => (
              <button key={key} type="button" onPointerEnter={() => setFocus(key)} onFocus={() => setFocus(key)}
                onBlur={() => setFocus(null)} onClick={() => setFocus(key)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors ${focus === key ? "bg-gray-100" : ""}`}>
                <span className="w-28 shrink-0 whitespace-nowrap">{label}</span>
                <span className={`h-1 min-w-6 flex-1 overflow-hidden rounded-full bg-gray-200 ${pnlColor(v)}`}>
                  <span className="block h-full rounded-full bg-current transition-[width] duration-300" style={{ width: `${(Math.abs(v) / biggest) * 100}%` }} />
                </span>
                <span className={`shrink-0 text-right font-medium ${pnlColor(v)}`}><CountUp key={cur} to={v} format={(x) => signedMoney(x, cur)} /></span>
              </button>
            ))}
          </div>
          {unpriced > 0 && <p className="px-3 pt-2 text-xs text-gray-500">{unpriced} {unpriced === 1 ? "holding has" : "holdings have"} no live price and count as no gain or loss.</p>}
        </div>
      )}
    </div>
  );
}
