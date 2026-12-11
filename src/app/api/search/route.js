import { NextResponse } from "next/server";
import { yf, cached } from "@/lib/yahoo";

// GET /api/search?q=reliance -> { results: [{ symbol, name, exchange }] }
export async function GET(request) {
  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 1) return NextResponse.json({ results: [] });
  try {
    const res = await cached(`s:${q.toLowerCase()}`, 60_000, () =>
      yf.search(q, { quotesCount: 10, newsCount: 0 }));
    const results = (res.quotes || [])
      .filter((x) => x.symbol && (x.quoteType === "EQUITY" || x.quoteType === "ETF"))
      .map((x) => ({ symbol: x.symbol, name: x.longname || x.shortname || x.symbol,
                     exchange: x.exchDisp || x.exchange, type: x.quoteType }))
      // Indian listings first
      .sort((a, b) => (/\.(NS|BO)$/.test(b.symbol) ? 1 : 0) - (/\.(NS|BO)$/.test(a.symbol) ? 1 : 0));
    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json({ results: [], error: String(e.message || e) }, { status: 502 });
  }
}
