import { compact, money, num, pct } from "@/lib/format";

// "Key statistics" box like on most trading sites
export default function StockDetails({ q }) {
  const cur = q.currency || "INR";
  const rows = [
    ["Open", money(q.open, cur)],
    ["Previous close", money(q.previousClose, cur)],
    ["Day high", money(q.dayHigh, cur)],
    ["Day low", money(q.dayLow, cur)],
    ["52-week high", money(q.week52High, cur)],
    ["52-week low", money(q.week52Low, cur)],
    ["Volume", compact(q.volume)],
    ["Avg volume (3M)", compact(q.avgVolume)],
    ["Market cap", q.marketCap ? `${cur === "INR" ? "₹" : "$"}${compact(q.marketCap)}` : "—"],
    ["P/E ratio", num(q.pe)],
    ["EPS (TTM)", money(q.eps, cur)],
    ["Dividend yield", q.dividendYield != null ? `${num(q.dividendYield)}%` : "—"],
    ["Book value", money(q.bookValue, cur)],
    ["Price / Book", num(q.priceToBook)],
  ];
  // where today's price sits in the 52-week range
  const span = q.week52High - q.week52Low;
  const pos = span > 0 ? Math.min(100, Math.max(0, ((q.price - q.week52Low) / span) * 100)) : null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">Key statistics</h2>
      {pos != null && (
        <div className="mb-4">
          <div className="mb-1 flex justify-between text-xs text-gray-500">
            <span>52W low {money(q.week52Low, cur)}</span><span>52W high {money(q.week52High, cur)}</span>
          </div>
          <div className="relative h-1.5 rounded bg-gray-200">
            <div className="absolute -top-1 h-3.5 w-1 rounded bg-blue-600" style={{ left: `${pos}%` }} />
          </div>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-gray-500">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
