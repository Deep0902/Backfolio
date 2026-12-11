"use client";
import { useEffect, useRef, useState } from "react";

// Pages already welcomed during this page load. Kept in memory only (not localStorage or
// sessionStorage), so moving between pages shows each pop-up once, and a refresh shows it again.
const seen = new Set();

/** Welcome pop-up for guests. `page` is a key ("portfolio" | "orders"). */
export default function GuestWelcome({ page, show, icon, title, intro, points }) {
  const [open, setOpen] = useState(false);
  const okRef = useRef(null);

  useEffect(() => {
    if (show && !seen.has(page)) { seen.add(page); setOpen(true); }
  }, [show, page]);

  useEffect(() => {
    if (!open) return;
    okRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="guest-welcome-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-2xl">{icon}</div>
        <h2 id="guest-welcome-title" className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-gray-600">{intro}</p>
        <ul className="mt-4 space-y-2 text-sm text-gray-700">
          {points.map(([emoji, text]) => (
            <li key={text} className="flex gap-2"><span aria-hidden>{emoji}</span><span>{text}</span></li>
          ))}
        </ul>
        <button ref={okRef} onClick={() => setOpen(false)}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300">
          OK, got it
        </button>
      </div>
    </div>
  );
}
