"use client";
import { useState } from "react";
import { usePortfolioState, createPortfolio, switchPortfolio, renamePortfolio, deletePortfolio } from "@/lib/store";

// Pick the active portfolio (holdings, orders and new trades all use it), and create / rename /
// delete portfolios. `compact` shows just the dropdown (used in the trade panel).
export default function PortfolioSwitcher({ compact = false }) {
  const { portfolios, activePortfolio, loading } = usePortfolioState();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = portfolios.find((p) => p.id === activePortfolio);

  async function run(fn) {
    setBusy(true); setError("");
    const res = await fn();
    setBusy(false);
    if (!res.ok) setError(res.error);
  }
  const create = () => {
    const name = prompt("Name for the new portfolio:", `Portfolio ${portfolios.length + 1}`);
    if (name !== null) run(() => createPortfolio(name));
  };
  const rename = () => {
    const name = prompt("Rename portfolio:", active?.name);
    if (name !== null && name.trim() !== active?.name) run(() => renamePortfolio(activePortfolio, name));
  };
  const remove = () => {
    if (confirm(`Delete "${active?.name}" and all its orders? This can't be undone.`)) run(() => deletePortfolio(activePortfolio));
  };

  const btn = "whitespace-nowrap rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {/* <label htmlFor={compact ? "pf-compact" : "pf-main"} className="text-gray-500">Portfolio</label> */}
      <select id={compact ? "pf-compact" : "pf-main"} value={activePortfolio} disabled={loading || busy}
        onChange={(e) => run(() => switchPortfolio(e.target.value))}
        className="max-w-[60vw] rounded-md border border-gray-300 bg-white px-2 py-1 text-sm font-medium focus:border-blue-500 focus:outline-none sm:max-w-xs">
        {portfolios.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      {!compact && (
        <>
          <button onClick={create} disabled={busy} className={btn}>+ New</button>
          <button onClick={rename} disabled={busy} className={btn}>Rename</button>
          <button onClick={remove} disabled={busy || portfolios.length === 1} className={btn}
            title={portfolios.length === 1 ? "You need at least one portfolio" : "Delete this portfolio"}>Delete</button>
        </>
      )}
      {error && <span className="w-full text-xs text-red-600">{error}</span>}
    </div>
  );
}
