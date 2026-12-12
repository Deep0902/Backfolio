import Link from "next/link";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      {/* Phone: row 1 = logo · links · sign out, row 2 = full-width search.
          sm and up: one row = logo · links · search · sign out */}
      <div className="mx-auto flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <Link href="/" className="order-1 flex shrink-0 items-center gap-2 text-lg font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon.svg" alt="" width={28} height={28} className="h-7 w-7" />
          StockSim
        </Link>
        <nav className="order-2 ml-auto flex gap-4 text-sm text-gray-600 sm:ml-0">
          <Link href="/portfolio" className="hover:text-black">Portfolio</Link>
          <Link href="/orders" className="hover:text-black">Orders</Link>
        </nav>
        <div className="order-4 w-full sm:order-3 sm:flex sm:w-auto sm:flex-1 sm:justify-end"><SearchBar /></div>
        <div className="order-3 flex shrink-0 items-center gap-3 sm:order-4">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
