import { NextResponse } from "next/server";
import { priceAt } from "@/lib/yahoo";

// GET /api/price-at?symbol=TCS.NS&time=<ISO>  -> { price, priceTime }
// Public (used by guests to re-price an edited order).
export async function GET(request) {
  const sp = request.nextUrl.searchParams;
  const symbol = (sp.get("symbol") || "").toUpperCase();
  const when = new Date(sp.get("time"));
  if (!symbol || Number.isNaN(when.getTime())) return NextResponse.json({ error: "Missing symbol or time." }, { status: 400 });
  if (when > new Date()) return NextResponse.json({ error: "Date/time can't be in the future." }, { status: 400 });
  let hist;
  try { hist = await priceAt(symbol, when); } catch { hist = null; }
  if (!hist) return NextResponse.json({ error: `No market price found for ${symbol} around that time.` }, { status: 400 });
  return NextResponse.json({ price: hist.price, priceTime: hist.priceTime.getTime() });
}
