import { SITE_URL } from "@/lib/site";

// Served at /robots.txt. Keeps crawlers away from the hidden login page and the APIs.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/login", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
