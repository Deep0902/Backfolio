import { Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import { Suspense } from "react";
import RegisterSW from "@/components/RegisterSW";
import Footer from "@/components/Footer";
import BottomNav, { BottomNavBar } from "@/components/BottomNav";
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

// viewportFit "cover": the page is drawn under the phone's status and gesture bars, so they show
// the app's own (theme-aware) background instead of a fixed colour. theme-color is updated live
// by the theme script / toggle (lib/theme.js).
export const viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the theme script adds the "dark" class before React loads
    <html lang="en" className={`${geist.variable} h-full bg-gray-50 antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* bottom padding on phones keeps the footer clear of the floating bottom bar + gesture bar */}
      <body className="min-h-full bg-gray-50 pb-[calc(env(safe-area-inset-bottom)+5rem)] font-sans text-gray-900 sm:pb-0">
        <RegisterSW />
        <Navbar />
        <main className="mx-auto  px-4 py-6">{children}</main>
        <Footer />
        {/* usePathname is request-time data, so it sits in Suspense (cacheComponents) */}
        <Suspense fallback={<BottomNavBar pathname={null} />}>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
