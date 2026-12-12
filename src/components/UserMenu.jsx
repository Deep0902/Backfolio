"use client";
import { useEffect, useState } from "react";

// Top-right: nothing for guests (sign-in is only reachable at /login), "👤 deep · Sign out" when signed in
export default function UserMenu() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()).then((j) => setUser(j.userId)).catch(() => setUser(null));
  }, []);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  if (!user) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      {/* name hidden on phones to keep the top row on one line */}
      <span className="hidden text-gray-700 sm:inline">👤 {user}</span>
      <button onClick={signOut} className="flex h-8 items-center whitespace-nowrap rounded-md border border-gray-300 px-3 leading-none hover:bg-gray-50">Sign out</button>
    </div>
  );
}
