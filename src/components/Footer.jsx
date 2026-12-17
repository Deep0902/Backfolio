// Site footer: what the app is, the usual disclaimers, and the author's links.
const LINKS = [
  {
    label: "GitHub", href: "https://github.com/Deep0902",
    icon: "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z",
  },
  {
    label: "LinkedIn", href: "https://www.linkedin.com/in/deeprakesh/",
    icon: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  },
  {
    label: "Portfolio", href: "https://deeprakesh.vercel.app/about",
    icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.93 6h-2.95a15.7 15.7 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8ZM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96ZM4.26 14a8.2 8.2 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26Zm.81 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.07 16Zm2.95-8H5.07a7.99 7.99 0 0 1 4.33-3.56A15.7 15.7 0 0 0 8.02 8ZM12 19.96A14.1 14.1 0 0 1 10.09 16h3.82A14.1 14.1 0 0 1 12 19.96ZM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4Zm.26 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56ZM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.2 8.2 0 0 1 0 4h-3.38Z",
  },
  {
    label: "Case Study", href: "https://deeprakesh.vercel.app/portfolio/backfolio",
    icon: "M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm0 2a1 1 0 0 0-1 1v2h16V5a1 1 0 0 0-1-1H5Zm-1 7v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8H4Zm3 2h3v2H7v-2Zm5 0h3v2h-3v-2Zm-5 4h3v2H7v-2Zm5 0h3v2h-3v-2Z",
  },
];

export default function Footer() {
  return (
    <footer className="mt-6 border-t border-gray-200 bg-white">
      <div className="mx-auto flex flex-col items-center gap-3 px-4 py-6 text-center text-xs text-gray-500 sm:flex-row sm:justify-between sm:text-left">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-gray-700">Backfolio · Paper trading simulator</p>
          <p>Virtual money only · prices from Yahoo Finance (may be delayed) · not investment advice</p>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-end">
          <nav aria-label="Project links" className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:justify-end">
            {LINKS.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-gray-600 hover:text-black">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d={l.icon} /></svg>
                {l.label}
              </a>
            ))}
          </nav>
          <p>Built by Deep Rakesh</p>
        </div>
      </div>
    </footer>
  );
}
