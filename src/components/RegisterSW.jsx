"use client";
import { useEffect } from "react";

// Registers the service worker (only in production builds, so it doesn't cache dev files)
export default function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
