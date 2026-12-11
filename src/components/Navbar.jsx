import Link from "next/link";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";

export default function Navbar() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex  flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon.svg" alt="" width={28} height={28} className="h-7 w-7" />
          StockSim
        </Link>
        <nav className="flex gap-4 text-sm text-gray-600">
          <Link href="/portfolio" className="hover:text-black">Portfolio</Link>
          <Link href="/orders" className="hover:text-black">Orders</Link>
        </nav>
        <div className="ml-auto w-full sm:w-auto sm:flex-1 sm:flex sm:justify-end"><SearchBar /></div>
        <UserMenu />
      </div>
    </header>
  );
}
