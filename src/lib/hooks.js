"use client";
import { useEffect, useState } from "react";

/** Returns `value` only after it stopped changing for `delay` ms. */
export function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/** Polls /api/quote for all `symbols` in ONE request every `interval` ms.
 *  Pauses while the browser tab is hidden. Returns { quotes, missing, error, updatedAt }. */
export function useQuotes(symbols, interval = 5000) {
  const key = [...new Set(symbols)].sort().join(",");
  const [data, setData] = useState({ quotes: {}, missing: [], error: null, updatedAt: null });

  useEffect(() => {
    if (!key) return;
    let stopped = false;
    let timer;
    let ctrl;
    async function tick() {
      if (document.hidden) { timer = setTimeout(tick, interval); return; }
      ctrl = new AbortController();
      try {
        const r = await fetch(`/api/quote?symbols=${encodeURIComponent(key)}`, { signal: ctrl.signal, cache: "no-store" });
        const j = await r.json();
        if (!stopped) setData((d) => ({ quotes: { ...d.quotes, ...(j.quotes || {}) },
                                        missing: j.missing || [],
                                        error: j.error || null, updatedAt: new Date() }));
      } catch (e) {
        if (!stopped && e.name !== "AbortError") setData((d) => ({ ...d, error: "Network error" }));
      }
      if (!stopped) timer = setTimeout(tick, interval);
    }
    tick();
    const onVis = () => { if (!document.hidden) { clearTimeout(timer); tick(); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { stopped = true; clearTimeout(timer); ctrl?.abort(); document.removeEventListener("visibilitychange", onVis); };
  }, [key, interval]);

  return data;
}
