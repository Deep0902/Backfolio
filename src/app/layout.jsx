import { Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import { Suspense } from "react";
import RegisterSW from "@/components/RegisterSW";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import DialogHost from "@/components/ui/Dialog";
import SmoothScroll from "@/components/SmoothScroll";
import BottomNav, { BottomNavBar } from "@/components/BottomNav";
import { THEME_SCRIPT, THEME_COLORS } from "@/lib/theme-script";
import { SITE_URL, SITE_NAME, PAGES } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SEO_KEYWORDS = [
  "Backfolio",
  "Backfolio app",
  "Backfolio stock simulator",
  "stock simulator",
  "stock market simulator",
  "stock trading simulator",
  "paper trading app",
  "paper trading platform",
  "virtual stock trading",
  "virtual trading app",
  "practice stock trading",
  "learn stock trading",
  "stock market practice",
  "stock trading practice",
  "free stock trading simulator",
  "free paper trading",
  "stock portfolio simulator",
  "virtual stock portfolio",
  "stock portfolio tracker",
  "portfolio management simulator",
  "investment portfolio tracker",
  "live stock prices",
  "live market prices",
  "real-time stock prices",
  "NSE stock simulator",
  "BSE stock simulator",
  "US stock simulator",
  "Indian stock market simulator",
  "NSE BSE US stocks",
  "NSE stocks",
  "BSE stocks",
  "US stocks",
  "NSE trading practice",
  "BSE trading practice",
  "buy and sell stocks",
  "stock buy sell simulator",
  "market order simulator",
  "instant market orders",
  "historical stock trading",
  "historical trade backtesting",
  "stock trade backtesting",
  "backtest stock trades",
  "historical stock price lookup",
  "edit historical trades",
  "stock order history",
  "stock trade log",
  "portfolio P&L calculator",
  "stock profit loss calculator",
  "realized P&L",
  "unrealized P&L",
  "today's P&L",
  "multi-currency portfolio",
  "multi-currency stock portfolio",
  "portfolio performance calculator",
  "stock holdings tracker",
  "stock watchlist",
  "stock chart",
  "stock price chart",
  "stock statistics",
  "stock search",
  "NSE stock search",
  "BSE stock search",
  "US stock search",
  "virtual money trading",
  "no real money trading",
  "risk-free stock trading",
  "stock trading game",
  "stock market game",
  "investment practice app",
  "trading sandbox",
  "stock trading sandbox",
  "guest stock trading",
  "no sign-up stock simulator",
  "browser-based stock trading",
  "installable stock trading app",
  "PWA stock trading app",
  "offline stock trading app",
  "MongoDB stock portfolio",
  "cross-device portfolio tracker",
  "RELIANCE.NS",
  "TCS.NS",
  "AAPL",
  "MSFT",
];

// Defaults for every page (pages override title/description/keywords/canonical)
export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: PAGES.home.title, template: `${SITE_NAME} | %s` },
  description: PAGES.home.description,
  keywords: SEO_KEYWORDS,
  authors: [{ name: "Deep Rakesh", url: "https://deeprakesh.vercel.app/about" }],
  creator: "Deep Rakesh",
  openGraph: { siteName: SITE_NAME, title: PAGES.home.title, description: PAGES.home.description, url: "/", type: "website", images: ["/icons/icon-512.png"] },
  verification: { google: "swYWBYzRd8DK9pNsdXamVLGlCI1aVnFioBJk-H4gqaA" },
  robots: { index: true, follow: true },
  appleWebApp: { capable: true, title: "Backfolio", statusBarStyle: "default" },
};

// viewportFit "cover": the page is drawn under the phone's status and gesture bars, so they show
// the app's own (theme-aware) background instead of a fixed colour. theme-color is updated live
// by the theme script / toggle (lib/theme.js).
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the theme script adds the "dark" class before React loads
    <html lang="en" className={`${geist.variable} h-full bg-gray-50 antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Google Tag Manager */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MQWJL35D" />
        <script dangerouslySetInnerHTML={{ __html: "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());" }} />
      </head>
      {/* bottom padding on phones keeps the footer clear of the floating bottom bar + gesture bar */}
      <body className="flex min-h-dvh flex-col bg-gray-50 pb-[calc(env(safe-area-inset-bottom)+5rem)] font-sans text-gray-900 sm:pb-0">
        <SmoothScroll />
        <RegisterSW />
        <Navbar />
        <main className="mx-auto flex w-full flex-1 flex-col px-4 py-6">{children}</main>
        <Footer />
        <DialogHost />
        <Toaster />
        {/* usePathname is request-time data, so it sits in Suspense (cacheComponents) */}
        <Suspense fallback={<BottomNavBar pathname={null} />}>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
