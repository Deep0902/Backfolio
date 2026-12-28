import { NextResponse } from "next/server";
import { yf, cached } from "@/lib/yahoo";

// range -> how far back + candle size
const RANGES = {
  "1D": { days: 1, interval: "5m" },
  "1W": { days: 7, interval: "30m" },
  "1M": { days: 31, interval: "1d" },
  "6M": { days: 183, interval: "1d" },
  "1Y": { days: 366, interval: "1d" },
  "5Y": { days: 1830, interval: "1wk" },
};

// GET /api/chart?symbol=TCS.NS&range=1M -> { points: [{ time, value }] }
export async function GET(request) {
  const sp = request.nextUrl.searchParams;
  const symbol = (sp.get("symbol") || "").toUpperCase();
  const range = RANGES[sp.get("range")] ? sp.get("range") : "1M";
  if (!symbol) return NextResponse.json({ points: [] });
  const { days, interval } = RANGES[range];
  try {
    const data = await cached(`c:${symbol}:${range}`, range === "1D" ? 30_000 : 300_000, async () => {
      // 1D: go back a few days and keep only the last trading session (handles weekends/holidays)
      const back = range === "1D" ? 5 : days;
      const res = await yf.chart(symbol, { period1: new Date(Date.now() - back * 864e5), interval,
                                          includePrePost: range !== "1D" }); // 1D = regular hours only
      let quotes = (res.quotes || []).filter((q) => q.close != null);
      if (range === "1D" && quotes.length) {
        // split days by the exchange's clock: a US session crosses midnight in India
        const day = (q) => new Date(q.date).toLocaleDateString("en-CA", { timeZone: res.meta.exchangeTimezoneName });
        const lastDay = day(quotes.at(-1));
        quotes = quotes.filter((q) => day(q) === lastDay);
      }
      return quotes.map((q) => ({ time: Math.floor(new Date(q.date).getTime() / 1000), value: q.close }));
    });
    return NextResponse.json({ points: data, range });
  } catch (e) {
    return NextResponse.json({ points: [], error: String(e.message || e) }, { status: 502 });
  }
}
