// Site-wide SEO settings.
// Public URL of the site: set NEXT_PUBLIC_SITE_URL (e.g. https://stocksim.example.com) to use a
// custom domain. On Vercel it falls back to the production domain Vercel provides automatically.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000";

export const SITE_NAME = "StockSim";

/** Builds the metadata for one page: title, description, keywords, Open Graph, canonical. */
export function pageMeta({ title, description, keywords, path }) {
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_IN" },
    twitter: { card: "summary", title, description },
  };
}

export const PAGES = {
  home: {
    path: "/",
    title: "Stock Portfolio Simulator & Paper Trading App | Backtest Historical Trades",
    description: "Simulate stock trades, test historical buy and sell dates, and track multi-currency portfolio P&L in real time—no sign-up required. Free stock market backtesting and paper trading sandbox.",
    keywords: ["stock portfolio simulator", "paper trading app", "historical stock backtesting", "virtual stock trading", "stock P&L calculator", "multi-currency portfolio tracker", "free trading simulator"],
  },
  portfolio: {
    path: "/portfolio",
    title: "Live Virtual Portfolio & Multi-Currency P&L Tracker | Stock Simulator",
    description: "Monitor your simulated stock holdings, unrealized gains, and realized profit and loss across multiple currencies in real time.",
    keywords: ["virtual stock portfolio", "realized P&L tracker", "multi-currency stock holdings", "portfolio performance calculator", "simulated investment tracker"],
  },
  orders: {
    path: "/orders",
    title: "Order History & Historical Trade Backtester | Stock Simulator",
    description: "View, edit, and backtest your simulated buy and sell orders. Adjust trade timestamps to verify historical market prices and recalculate portfolio returns.",
    keywords: ["stock order history", "backtest trade dates", "historical stock price lookup", "edit paper trades", "stock trade log"],
  },
};
