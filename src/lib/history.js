// Shared by the server (signed-in users) and the browser (guests).
/** Replays all orders in time order and returns { error } if at any point a sell is
 *  bigger than the shares held then. Used to validate an edit before saving it. */
export function checkHistory(orders) {
  const held = {};
  for (const o of [...orders].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))) {
    held[o.symbol] = (held[o.symbol] || 0) + (o.side === "BUY" ? o.qty : -o.qty);
    if (held[o.symbol] < 0)
      return { error: `This change leaves the ${o.symbol} sell on ${new Date(o.timestamp).toLocaleString("en-IN")} selling more shares than you held then.` };
  }
  return {};
}
