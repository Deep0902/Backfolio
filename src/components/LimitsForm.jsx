"use client";
import { useState } from "react";
import { setLimits } from "@/lib/store";
import { limitScale, parseLimits } from "@/lib/limits";
import { money, pct, pnlColor } from "@/lib/format";
import { toast } from "@/lib/toast";
import SoftButton from "./ui/SoftButton";

/** "+5.20% from current price" under an input (red below the price, green above). */
function Distance({ value, price }) {
  const v = Number(value);
  if (value === "" || !price || !(v > 0)) return null;
  const d = ((v - price) / price) * 100;
  return <span className={`mt-0.5 block text-[11px] ${pnlColor(d)}`}>{pct(d)} {d < 0 ? "below" : "above"} current price</span>;
}

// Optional stop loss (lower limit) / target (upper limit) for a held stock. Blank = no limit.
// Mount it with a key of portfolio + symbol: the inputs keep what you typed (= what's saved after Save), so a
// save doesn't remount the form while you type.
export default function LimitsForm({ symbol, saved, currency, price }) {
  const [low, setLow] = useState(saved?.low ?? "");
  const [high, setHigh] = useState(saved?.high ?? "");
  const [busy, setBusy] = useState(false);
  // What Clear removed, for the Undo button. Only kept here, so leaving or refreshing the page discards it.
  const [cleared, setCleared] = useState(null);

  const check = parseLimits(low, high); // live check: stop loss must be below the target
  const hasSaved = saved && (saved.low != null || saved.high != null);

  async function store(l, h, title = "Limits saved") {
    setBusy(true);
    const r = await setLimits(symbol, l, h);
    setBusy(false);
    if (!r.ok) { toast.error("Limits not saved", r.error); return false; }
    const set = [l !== "" && `Stop loss ${money(Number(l), currency)}`, h !== "" && `Target ${money(Number(h), currency)}`].filter(Boolean);
    toast(set.length ? title : "Limits removed", set.length ? `${symbol}: ${set.join(" · ")}` : symbol);
    return true;
  }
  async function save(e) {
    e.preventDefault();
    if (busy || check.error) return;
    if (await store(low, high)) setCleared(null);
  }
  async function clear() {
    const before = { low, high, saved: hasSaved ? { low: saved.low ?? "", high: saved.high ?? "" } : null };
    if (hasSaved && !(await store("", ""))) return;
    setLow(""); setHigh("");
    // clearing unsaved typing after a Clear mustn't replace the saved limits Undo is holding
    setCleared(hasSaved || !cleared ? before : cleared);
  }
  async function undo() {
    // the ?. matter: the React Compiler reads these during render, when there may be nothing to undo
    const old = cleared?.saved;
    if (old && !(await store(old.low, old.high, "Limits restored"))) return;
    setLow(cleared?.low ?? ""); setHigh(cleared?.high ?? "");
    setCleared(null);
  }
  const edit = (set) => (e) => set(e.target.value);

  const input = "w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm";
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
        <span role="status" className="text-xs text-red-600">{check.error}</span>
        <div className="flex shrink-0 gap-2">
          {cleared && <SoftButton onClick={undo} disabled={busy}>Undo</SoftButton>}
          <SoftButton onClick={clear} disabled={busy || (!hasSaved && low === "" && high === "")}>Clear</SoftButton>
          <SoftButton type="submit" primary disabled={busy || !!check.error}>{busy ? "Saving…" : "Save"}</SoftButton>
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
