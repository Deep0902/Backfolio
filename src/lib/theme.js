"use client";
// Light / dark theme. The choice is saved in localStorage ("stocksim-theme"); with no saved
// choice it follows the phone/computer setting. The class is applied before the page draws by
// the inline script in app/layout.jsx (THEME_SCRIPT in lib/theme-script.js), so there's no white flash.
import { useSyncExternalStore } from "react";

import { THEME_KEY, THEME_COLORS as COLORS } from "./theme-script";

const current = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function subscribe(cb) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}

/** "light" | "dark", re-renders when the theme changes. */
export function useTheme() {
  return useSyncExternalStore(subscribe, current, () => "light");
}

/** Colour of the browser / installed-app status bar for this theme. */
export function syncThemeMeta(t) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = COLORS[t]; });
}

export function setTheme(t) {
  document.documentElement.classList.toggle("dark", t === "dark");
  localStorage.setItem(THEME_KEY, t);
  syncThemeMeta(t);
}
