import { NextResponse } from "next/server";
import { yf, cached, pickQuote } from "@/lib/yahoo";

// GET /api/quote?symbols=TCS.NS,INFY.NS  -> { quotes: { "TCS.NS": {...} } }
export async function GET(request) {
  const symbols = (request.nextUrl.searchParams.get("symbols") || "")
    .split(",").map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 50);
  if (!symbols.length) return NextResponse.json({ quotes: {} });
  try {
    const key = [...symbols].sort().join(",");
    const list = await cached(`q:${key}`, 3000, () => yf.quote(symbols, { return: "array" }));
    const quotes = {};
    for (const q of list) if (q?.regularMarketPrice != null) quotes[q.symbol] = pickQuote(q);
    // symbols Yahoo returned nothing for (typo / delisted / not a stock)
    const missing = symbols.filter((s) => !quotes[s]);
    return NextResponse.json({ quotes, missing });
  } catch (e) {
    return NextResponse.json({ error: "Could not fetch quotes", detail: String(e.message || e) }, { status: 502 });
  }
}
