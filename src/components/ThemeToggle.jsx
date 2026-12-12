"use client";
import { useEffect } from "react";
import { setTheme, syncThemeMeta, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  useEffect(() => syncThemeMeta(theme), [theme]); // status bar colour matches the theme
  return (
    <button onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-base hover:bg-gray-100">
      <span aria-hidden>{theme === "dark" ? "☀️" : "🌙"}</span>
    </button>
  );
}
