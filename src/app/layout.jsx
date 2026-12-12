import { Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import RegisterSW from "@/components/RegisterSW";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { SITE_URL, SITE_NAME, PAGES } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

// Defaults for every page (pages override title/description/keywords/canonical)
export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: PAGES.home.title, template: `%s | ${SITE_NAME}` },
  description: PAGES.home.description,
  verification: { google: "swYWBYzRd8DK9pNsdXamVLGlCI1aVnFioBJk-H4gqaA" },
  robots: { index: true, follow: true },
  appleWebApp: { capable: true, title: "StockSim", statusBarStyle: "default" },
};

export const viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the theme script adds the "dark" class before React loads
    <html lang="en" className={`${geist.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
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
