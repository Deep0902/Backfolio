"use client";
import { toggleWatch } from "./store";
import { toast } from "./toast";

/** Adds the stock to the watchlist, or removes it if it's already `watched`, and shows a toast. */
export async function toggleWatchlist(symbol, watched) {
  const res = await toggleWatch(symbol);
  if (!res.ok) toast.error("Watchlist not updated", res.error);
  else toast(watched ? "Removed from watchlist" : "Added to watchlist", symbol);
}
