import "server-only";
import YahooFinance from "yahoo-finance2";

// One shared client for all API routes (server only - avoids CORS and keeps calls in one place)
export const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

// Tiny in-memory cache so many open tabs / fast polling don't hammer Yahoo
const cache = new Map();
export async function cached(key, ttlMs, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return hit.v;
  const v = await fn();
  cache.set(key, { v, t: Date.now() });
  return v;
}

export function pickQuote(q) {
  return {
    symbol: q.symbol,
    name: q.longName || q.shortName || q.symbol,
    currency: q.currency,
    exchange: q.fullExchangeName || q.exchange,
    price: q.regularMarketPrice,
    change: q.regularMarketChange,
    changePercent: q.regularMarketChangePercent,
    previousClose: q.regularMarketPreviousClose,
    open: q.regularMarketOpen,
    dayHigh: q.regularMarketDayHigh,
    dayLow: q.regularMarketDayLow,
    volume: q.regularMarketVolume,
    avgVolume: q.averageDailyVolume3Month,
    marketCap: q.marketCap,
    pe: q.trailingPE,
    eps: q.epsTrailingTwelveMonths,
    dividendYield: q.dividendYield,
    bookValue: q.bookValue,
    priceToBook: q.priceToBook,
    week52High: q.fiftyTwoWeekHigh,
    week52Low: q.fiftyTwoWeekLow,
    marketState: q.marketState,
    time: q.regularMarketTime,
  };
}

// Candle sizes from finest to coarsest, with how far back Yahoo keeps each (days from now).
const INTERVALS = [["1m", 29], ["5m", 59], ["1h", 729], ["1d", Infinity]];

/** Market price of `symbol` at `when` (a Date): the close of the last candle that started at
 *  or before that moment (so nights, weekends and holidays use the last price before closing).
 *  Tries the finest candles Yahoo keeps for that age, and falls back to coarser ones if a
 *  request fails or has no data. Returns { price, priceTime, interval } or null. */
export async function priceAt(symbol, when) {
  const now = Date.now();
  for (const [interval, maxDays] of INTERVALS) {
    const oldest = now - maxDays * 864e5;
    if (when.getTime() < oldest) continue;                     // too old for this candle size
    // look back up to 7 days (weekends/holidays), but never past what Yahoo allows
    const period1 = new Date(Math.max(when.getTime() - 7 * 864e5, oldest + 36e5));
    const period2 = new Date(Math.min(now, when.getTime() + 864e5));
    try {
      const res = await yf.chart(symbol, { period1, period2, interval });
      const last = (res.quotes || []).filter((q) => q.close != null && new Date(q.date) <= when).at(-1);
      if (last) return { price: last.close, priceTime: new Date(last.date), interval };
    } catch {
      // try the next (coarser) candle size
    }
  }
  return null;
}
