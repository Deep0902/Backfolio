// Formatting helpers (Indian grouping for INR, IST timestamps)
const SYMBOLS = { INR: "₹", USD: "$", EUR: "€", GBP: "£", JPY: "¥" };

export function money(n, currency = "INR", digits = 2) {
  if (n == null || Number.isNaN(n)) return "—";
  const sign = n < 0 ? "-" : "";
  const s = Math.abs(n).toLocaleString(currency === "INR" ? "en-IN" : "en-US",
    { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${sign}${SYMBOLS[currency] ?? currency + " "}${s}`;
}
export function signedMoney(n, currency = "INR") {
  if (n == null || Number.isNaN(n)) return "—";
  return (n > 0 ? "+" : "") + money(n, currency);
}
export function pct(n) {
  if (n == null || Number.isNaN(n)) return "—";
  return `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
}
export function compact(n) {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 1e12) return (n / 1e12).toFixed(2) + " T";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + " B";
  if (n >= 1e7) return (n / 1e7).toFixed(2) + " Cr";
  if (n >= 1e5) return (n / 1e5).toFixed(2) + " L";
  return n.toLocaleString("en-IN");
}
export function num(n, d = 2) {
  return n == null || Number.isNaN(n) ? "—" : n.toLocaleString("en-IN", { maximumFractionDigits: d });
}
export function dateTime(ts) {
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
  });
}
export const pnlColor = (n) => (n > 0 ? "text-green-600" : n < 0 ? "text-red-600" : "text-gray-600");
