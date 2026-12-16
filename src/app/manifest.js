// Web app manifest -> served at /manifest.webmanifest (makes the app installable)
export default function manifest() {
  return {
    name: "Backfolio: Stock Market Simulator",
    short_name: "Backfolio",
    description: "Backfolio: free paper trading with live NSE, BSE and US stock prices",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
