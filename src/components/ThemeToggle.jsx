"use client";
import { useEffect } from "react";
import { setTheme, syncThemeMeta, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  useEffect(() => syncThemeMeta(theme), [theme]); // status bar colour matches the theme

  function switchTheme(nextTheme, event) {
    const root = document.documentElement;
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(nextTheme);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));

    root.style.setProperty("--theme-cx", `${cx}px`);
    root.style.setProperty("--theme-cy", `${cy}px`);
    root.style.setProperty("--theme-r", `${radius}px`);
    root.dataset.themeAnim = "1";

    document.startViewTransition(() => setTheme(nextTheme)).finished.then(
      () => delete root.dataset.themeAnim,
      () => delete root.dataset.themeAnim,
    );
  }

  return (
    <button type="button" onClick={(event) => switchTheme(next, event)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-base hover:bg-gray-100">
      <span aria-hidden>{theme === "dark" ? "☀️" : "🌙"}</span>
    </button>
  );
}
