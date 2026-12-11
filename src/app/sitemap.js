import { SITE_URL, PAGES } from "@/lib/site";

// Served at /sitemap.xml. Only public pages (no /login).
export default function sitemap() {
  return [
    { url: `${SITE_URL}${PAGES.home.path}`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}${PAGES.portfolio.path}`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}${PAGES.orders.path}`, changeFrequency: "weekly", priority: 0.7 },
  ];
}
