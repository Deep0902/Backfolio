"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Floating bottom navigation for phones (hidden from sm up, where the navbar has the links).
// The highlight is one pill that slides between the tabs (CSS transform transition).
const TABS = [
  { href: "/portfolio", label: "Portfolio", match: (p) => p === "/" || p === "/portfolio",
    icon: "M3 13h4v8H3v-8Zm7-5h4v13h-4V8Zm7-5h4v18h-4V3Z" },
  { href: "/orders", label: "Orders", match: (p) => p === "/orders",
    icon: "M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5M9 12h8M9 16h8M9 8h3" },
];

export function BottomNavBar({ pathname }) {
  const active = pathname ? TABS.findIndex((t) => t.match(pathname)) : -1;
  return (
    <nav aria-label="Main"
      className="fixed inset-x-0 z-40 mx-auto w-[min(88vw,320px)] sm:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      <div className="relative grid grid-cols-2 rounded-full border border-gray-200 bg-white p-1 shadow-lg">
        {/* sliding active indicator */}
        <span aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-emerald-600 transition-[transform,opacity] duration-300 ease-out ${active < 0 ? "opacity-0" : "opacity-100"}`}
          style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }} />
        {TABS.map((t, i) => (
          <Link key={t.href} href={t.href} aria-current={i === active ? "page" : undefined}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-colors duration-300 ${i === active ? "text-white" : "text-gray-600"}`}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.icon} /></svg>
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function BottomNav() {
  return <BottomNavBar pathname={usePathname()} />;
}
