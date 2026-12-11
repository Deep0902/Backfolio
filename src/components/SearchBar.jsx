"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/lib/hooks";

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const debounced = useDebounce(q.trim(), 350);
  const box = useRef(null);

  // fetch only after typing pauses; abort the previous request if a new one starts
  useEffect(() => {
    if (!debounced) { setResults([]); return; }
    const ctrl = new AbortController();
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => { setResults(j.results || []); setActive(0); setOpen(true); })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [debounced]);

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function go(r) {
    setOpen(false); setQ("");
    router.push(`/stock/${encodeURIComponent(r.symbol)}`);
  }
  function onKey(e) {
    if (!open || !results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
    if (e.key === "Escape") setOpen(false);
  }

  return (
    <div ref={box} className="relative w-full max-w-md">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => results.length && setOpen(true)}
        onKeyDown={onKey}
        placeholder="Search stocks (e.g. TCS, Reliance, AAPL)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      {loading && <span className="absolute right-3 top-2.5 text-xs text-gray-400">…</span>}
      {open && q && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
          {results.length === 0 && !loading && <li className="px-3 py-2 text-sm text-gray-500">No stocks found</li>}
          {results.map((r, i) => (
            <li key={r.symbol}>
              <button
                onMouseDown={() => go(r)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full justify-between px-3 py-2 text-left text-sm ${i === active ? "bg-blue-50" : ""}`}
              >
                <span><span className="font-medium">{r.symbol}</span> <span className="text-gray-500">{r.name}</span></span>
                <span className="text-xs text-gray-400">{r.exchange}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
