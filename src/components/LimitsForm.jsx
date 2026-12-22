"use client";
import { useState } from "react";
import { setLimits } from "@/lib/store";
import { limitScale, parseLimits } from "@/lib/limits";
import { pct, pnlColor } from "@/lib/format";

/** "+5.20% from current price" under an input (red below the price, green above). */
function Distance({ value, price }) {
  const v = Number(value);
  if (value === "" || !price || !(v > 0)) return null;
  const d = ((v - price) / price) * 100;
  return <span className={`mt-0.5 block text-[11px] ${pnlColor(d)}`}>{pct(d)} {d < 0 ? "below" : "above"} current price</span>;
}

// Optional stop loss (lower limit) / target (upper limit) for a held stock. Blank = no limit.
// Mount it with key={symbol}: the inputs keep what you typed (= what's saved after Save), so a
// save doesn't remount the form and wipe its message.
export default function LimitsForm({ symbol, saved, currency, price }) {
  const [low, setLow] = useState(saved?.low ?? "");
  const [high, setHigh] = useState(saved?.high ?? "");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const check = parseLimits(low, high); // live check: stop loss must be below the target
  const hasSaved = saved && (saved.low != null || saved.high != null);

  async function store(l, h, okText) {
    setBusy(true);
    const r = await setLimits(symbol, l, h);
    setBusy(false);
    setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error });
  }
  function save(e) {
    e.preventDefault();
    if (busy || check.error) return;
    store(low, high, low === "" && high === "" ? "Limits removed." : "Limits saved.");
  }
  function clear() {
    setLow(""); setHigh("");
    store("", "", "Limits cleared.");
  }
  const edit = (set) => (e) => { set(e.target.value); setMsg(null); };

  const input = "w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm";
  const error = msg && !msg.ok ? msg.text : check.error;
  return (
    <form onSubmit={save} className="mt-3 border-t border-gray-100 pt-2">
      <p className="mb-1 text-xs font-medium text-gray-500">Limits (optional)</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-gray-500">Stop loss ({currency})
          <input type="number" min="0" step="any" inputMode="decimal" value={low} placeholder="None"
            onChange={edit(setLow)} aria-invalid={!!check.error} className={input} />
          <Distance value={low} price={price} />
        </label>
        <label className="text-xs text-gray-500">Target ({currency})
          <input type="number" min="0" step="any" inputMode="decimal" value={high} placeholder="None"
            onChange={edit(setHigh)} aria-invalid={!!check.error} className={input} />
          <Distance value={high} price={price} />
        </label>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span role="status" className={`text-xs ${error ? "text-red-600" : "text-gray-500"}`}>{error || msg?.text}</span>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={clear} disabled={busy || (!hasSaved && low === "" && high === "")}
            className="rounded-md border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50">
            Clear
          </button>
          <button type="submit" disabled={busy || !!check.error}
            className="rounded-md bg-gray-900 px-3 py-1 text-xs font-semibold text-gray-50 hover:bg-gray-700 disabled:opacity-50">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
}

/** Red "SL hit" / green "Target hit" pill. */
export function LimitBadge({ hit }) {
  if (!hit) return null;
  return hit === "low"
    ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">SL hit</span>
    : <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Target hit</span>;
}

/** Red-to-green bar with a marker showing where the price is between the stop loss and the target.
 *  A side with no limit stays gray. */
export function LimitBar({ price, limits }) {
  const scale = limitScale(price, limits);
  if (scale == null) return null;
  const { low, high } = limits;
  const away = (l) => pct((Math.abs(price - l) / price) * 100).replace("+", "");
  const text = [
    low != null && (price <= low ? "Stop loss hit" : `${away(low)} above stop loss`),
    high != null && (price >= high ? "Target hit" : `${away(high)} below target`),
  ].filter(Boolean).join(" · ");
  return (
    <div role="img" aria-label={text} title={text}
      className={`relative h-1.5 rounded-full bg-linear-to-r via-gray-200 ${low != null ? "from-red-600" : "from-gray-200"} ${high != null ? "to-green-600" : "to-gray-200"}`}>
      <span className="absolute -top-0.5 h-2.5 w-1 -translate-x-1/2 rounded-full bg-gray-900 ring-2 ring-gray-50 transition-[left] duration-500"
        style={{ left: `${(scale + 1) * 50}%` }} />
    </div>
  );
}
