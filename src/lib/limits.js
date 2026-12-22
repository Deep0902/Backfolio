// Optional stop loss (low) / target (high) per stock and portfolio. Shared by the browser store and the API.

/** { SYMBOL: { low, high } } for one portfolio, from the stored list. */
export function limitsMap(list = [], portfolioId) {
  const out = {};
  for (const l of list) if (l.portfolioId === portfolioId) out[l.symbol] = { low: l.low ?? null, high: l.high ?? null };
  return out;
}
/** Check stop-loss / target values: each is optional (blank = none), must be > 0, and low < high.
 *  Returns { low, high } as numbers or null, or { error }. */
export function parseLimits(low, high) {
  const num = (v) => (v === "" || v == null ? null : Number(v));
  low = num(low); high = num(high);
  if ([low, high].some((v) => v != null && !(Number.isFinite(v) && v > 0))) return { error: "Limits must be numbers above 0." };
  if (low != null && high != null && low >= high) return { error: "Stop loss must be lower than the target." };
  return { low, high };
}

/** "low" when the price is at/below the stop loss, "high" at/above the target, else null. */
export function limitHit(price, l) {
  if (price == null || !l) return null;
  if (l.low != null && price <= l.low) return "low";
  if (l.high != null && price >= l.high) return "high";
  return null;
}

const NEAR_RANGE = 10; // with only one limit set, the colour starts this % away from it

/** Where the price sits between the limits: -1 = at the stop loss, 0 = neutral, 1 = at the target.
 *  Both set: 0 is halfway between them. Only one set: 0 is NEAR_RANGE% or more away from it.
 *  null when there is no price or no limit. */
export function limitScale(price, l) {
  if (price == null || !l || (l.low == null && l.high == null)) return null;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  if (l.low != null && l.high != null) return clamp(((price - l.low) / (l.high - l.low)) * 2 - 1, -1, 1);
  if (l.low != null) return clamp(((price - l.low) / l.low) * (100 / NEAR_RANGE) - 1, -1, 0);
  return clamp(1 - ((l.high - price) / l.high) * (100 / NEAR_RANGE), 0, 1);
}
