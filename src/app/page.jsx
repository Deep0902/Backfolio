import Dashboard from "@/components/Dashboard";
import { pageMeta, PAGES, SITE_URL, SITE_NAME } from "@/lib/site";

export const metadata = pageMeta(PAGES.home);

const organizationId = `${SITE_URL}/#organization`;
const websiteId = `${SITE_URL}/#website`;
const logoUrl = `${SITE_URL}/icons/icon-512.png`;

// Structured data gives Google the app name and logo for search results.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_NAME,
      url: SITE_URL,
      sameAs: ["https://github.com/Deep0902/Stock-Simulator"],
      logo: {
        "@type": "ImageObject",
        "@id": `${logoUrl}#logo`,
        url: logoUrl,
        contentUrl: logoUrl,
        width: 512,
        height: 512,
        caption: SITE_NAME,
      },
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["Backfolio App", "Backfolio Paper Trading", "Backfolio Stock Simulator"],
      inLanguage: "en-IN",
      publisher: { "@id": organizationId },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#application`,
      name: SITE_NAME,
      alternateName: "Backfolio Stock Market Simulator",
      url: SITE_URL,
      description: PAGES.home.description,
      applicationCategory: "FinanceApplication",
      applicationSubCategory: "Stock portfolio simulator / paper trading",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      image: logoUrl,
      publisher: { "@id": organizationId },
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      featureList: [
        "Paper trading with live NSE, BSE and US stock prices",
        "Backtest trades by editing historical buy and sell dates",
        "Multi-currency realized and unrealized P&L tracking",
        "Order history with CSV export",
        "Watchlist",
        "No sign-up required",
      ],
      keywords: PAGES.home.keywords.join(", "),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section aria-labelledby="home-title">
        {/* main heading for search engines and screen readers; the visible UI starts below */}
        <h1 id="home-title" className="sr-only">Backfolio: Free Stock Market Simulator &amp; Paper Trading App</h1>
        <p className="sr-only">{PAGES.home.description}</p>
        <Dashboard headingLevel="h2" />
      </section>
    </>
  );
}
