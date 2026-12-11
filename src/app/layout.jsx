import { Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import RegisterSW from "@/components/RegisterSW";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata = {
  title: "StockSim · Paper trading",
  description: "Simulated stock trading with live prices",
  appleWebApp: { capable: true, title: "StockSim", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-180.png" },
};

export const viewport = { themeColor: "#2563eb" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full bg-gray-50 font-sans text-gray-900">
        <RegisterSW />
        <Navbar />
        <main className="mx-auto  px-4 py-6">{children}</main>
        <footer className="py-6 text-center text-xs text-gray-400">
          Paper trading only · prices from Yahoo Finance (may be delayed)
        </footer>
      </body>
    </html>
  );
}
