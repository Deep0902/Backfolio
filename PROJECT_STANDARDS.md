# Project Standards: how Deep builds web apps

This is the reference for every new build and change. It comes from two projects:
**Backfolio** (`D:\Code\GitHub\Stock-Simulator`, Next.js paper-trading app,
https://back-folio.vercel.app/) and **Numerate** (`D:\Code\GitHub\Numerate`, Next.js
stock gain & tax calculator, https://numerate-stocks.vercel.app/).

Follow these by default. If a request says otherwise, the request wins.

---

## 1. Working rules (read first)

| Rule | Detail |
|---|---|
| **Never commit** | Don't run `git commit` or `git push` unless asked in words. Leave changes uncommitted. |
| **Never run the build** | Don't run `next build` or `npm run build`; Deep checks builds. **Run ESLint** on the files you changed instead, and fix what it finds. |
| **Don't kill Deep's dev server** | Deep's own `next dev` usually runs on port **3000**. Don't stop it or start a second one in the same folder. |
| **Stick to the request** | Change only what was asked. When told "do not touch anything else", don't refactor, rename or restyle unrelated code. |
| **Respect Deep's own edits** | Deep often edits files between requests, for example commenting out a column. Treat what's on disk as intentional and never "restore" it. |
| **Keep code simple** | Small, readable components; plain functions; short comments explaining *why*. No over-engineering, no extra abstractions or libraries "for later". |
| **Update the README** | Every feature gets a short README note: what it does and how to test it (step-by-step "Flow" with **Expected:** results). |
| **Read the Next.js docs in `node_modules`** | Next 16 differs from older versions. Check `node_modules/next/dist/docs/` before using an API (AGENTS.md says the same). |
| **Ask before outward-facing actions** | Publishing, sending messages and deleting data need a clear yes first. |
| **Search online when asked** | If Google blocks automated searches with a CAPTCHA, don't try to get past it; use the web-search tool instead and say so. |

---

## 2. Stack & project setup

### Versions and tools
- **Next.js 16** (App Router, Turbopack), **React 19**, **Tailwind CSS 4**, React Compiler on
  (`reactCompiler: true` + `babel-plugin-react-compiler`).
- **Language:** Backfolio uses **plain JS** with **`.jsx`** for every component and page (not
  `.js`); `lib/` helpers are `.js`. Numerate uses **TypeScript** (`.tsx`/`.ts`). Use whatever the
  project already uses; for a new JS project, use `.jsx` for components.
- **Path alias:** `@/*` → `./src/*` (in `jsconfig.json` or `tsconfig.json`).
- **Folders:** `src/app` (routes), `src/components`, `src/lib`, `public/` (icons, `sw.js`, `offline.html`).
- **Libraries we use:** `motion` (CountUp animation), `iron-session` (auth cookie),
  `mongodb` (official driver, no ORM), `yahoo-finance2` (market data), `lightweight-charts`
  (price charts). Don't add UI kits or state libraries; use Tailwind + React.

### `next.config` (Backfolio pattern)
```js
const nextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
```
- **`cacheComponents`:** anything that reads request-time data (`usePathname`, `cookies()`,
  `new Date()` in server components) must be inside `<Suspense>` or in a client component.
  Don't put `new Date().getFullYear()` in server-rendered footers; write static text instead.
- **Middleware:** Next 16 renamed `middleware` to `proxy.js`. Only add one when it's really needed.

### Environment variables (`.env`, never committed)
| Var | Purpose |
|---|---|
| `MONGODB_URI` | Optional. Without it the app runs in **guest-only mode** and must not crash. |
| `DB_NAME` | MongoDB database name. |
| `SESSION_SECRET` | iron-session password; **must be 32+ characters**, or sign-in is disabled. |
| `NEXT_PUBLIC_SITE_URL` | Public URL for SEO; falls back to Vercel's `VERCEL_PROJECT_PRODUCTION_URL`. |

### Deployment
- **Hosting:** Vercel. The app must deploy and work **with no env vars set** (guest mode).
- **No database:** with `MONGODB_URI` missing, routes answer "not signed in" / "sign-in
  disabled". Never call `.startsWith` or `new MongoClient(undefined)` on a missing variable.

---

## 3. Architecture

### Frontend
- **Server and client split:** pages are server components that render client components for
  anything interactive (`"use client"` at the top).
- **Client store:** a small module store with `useSyncExternalStore` (see Backfolio `lib/store.js`).
  No Redux or Zustand.
- **Derive, don't store:** compute values from source data. For example, holdings are derived
  from orders by the **average-cost method**, and realised P&L is kept **per currency**.
- **Live values** refresh every few seconds while the tab is visible, and pause when it's hidden.
- **Prompts:** `prompt()`/`confirm()` are fine for simple actions such as naming a portfolio or
  confirming a delete.

### Backend / APIs
- **Route handlers:** `src/app/api/<name>/route.js` exporting `GET`/`POST`/`PATCH`/`DELETE`, returning
  `NextResponse.json(...)` with proper status codes (400 bad input, 401 not signed in,
  404 not found, 503 feature disabled).
- **Server-only modules:** `lib/db.js`, `lib/session.js` and similar start with `import "server-only"`.
- **MongoDB:** a lazy, shared connection (cached on `globalThis` and reset on failure so it can retry):
  ```js
  export const dbEnabled = Boolean(process.env.MONGODB_URI);
  export async function getDb() {
    if (!dbEnabled) throw new Error("MongoDB is not configured");
    globalThis._mongo ??= new MongoClient(process.env.MONGODB_URI).connect()
      .catch((e) => { globalThis._mongo = undefined; throw e; });
    return (await globalThis._mongo).db(process.env.DB_NAME);
  }
  ```
- **Scope data to the user:** filter every query by `userId`, and by `portfolioId` when the app
  has several portfolios.
- **Validate history on edit and delete:** replay a symbol's orders oldest first, and refuse any
  edit or delete that would leave a sell of more shares than were held at that time
  (`checkHistory`).
- **Migrate old data on read:** when the data shape changes, upgrade old records the first time
  they're read. On the server, add a default portfolio and tag untagged orders. For guests,
  upgrade the old localStorage shape. Never lose user data.

### Market data (Yahoo Finance)
- **All calls run server-side** in `lib/yahoo.js` and are exposed through `/api/quote`,
  `/api/search`, `/api/chart` and `/api/price-at`.
- **Historical price for a date/time (`priceAt`):** try intervals **1m → 5m → 1h → 1d** and
  clamp each to Yahoo's range limits (1m ≈ last 7 days, 5m ≈ last 60 days, 1h ≈ 730 days).
  Old dates must still return a daily price.
- **Editing an order's date:** recompute its price from `priceAt`.
- **Delayed data:** always label prices "may be delayed".

### Auth: iron-session + sign-in flow
- **Credentials for now:** user ID **`deep`**, password **`deep`**, in a simple
  `USERS = { deep: "deep" }` map. **Basic match check only**, no complex validation.
- **No encryption anywhere:** data in request payloads and in MongoDB is stored as **plain,
  unencrypted** data, with no hashing or field encryption. The one exception is iron-session's
  own cookie seal, which the library always applies; tell Deep about it rather than hiding it.
- **Session settings:**
  ```js
  export const sessionOptions = {
    password: process.env.SESSION_SECRET,
    cookieName: "<app>-session",
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
  };
  export const authEnabled = dbEnabled && (process.env.SESSION_SECRET?.length ?? 0) >= 32;
  ```
- **Session shape:** `{ userId, isLoggedIn }`. `currentUser()` returns `null` when auth is
  disabled or the cookie is bad; never throw.
- **Routes:**
  - `POST /api/auth/login` `{userId, password}` → 401 "Invalid user ID or password" on a mismatch;
  - `POST /api/auth/logout`;
  - `GET /api/auth/me` → `{ userId | null }`.
- **Guest-first:**
  - **Signed out:** the app fully works and saves to **localStorage** (`<app>-guest` key).
  - **Signed in:** everything goes through the APIs to MongoDB.
  - **Navbar:** **hide the sign-in UI from guests**. `/login` is reachable only by URL and is `noindex`.
    Signed-in users see "👤 deep · Sign out".
- **No login history:** don't store login/session history records.
- **Guest welcome pop-up:** component state only, so it shows again on every refresh. Not persisted.

---

## 4. Design & UI

### Fonts
- **Backfolio:** **Geist** (`next/font/google`, variable `--font-geist-sans`), mapped in CSS:
  `@theme inline { --font-sans: var(--font-geist-sans), system-ui, sans-serif; }`.
- **Numerate:** **Outfit** (`next/font/google`), applied on `<html>`.
- **Numbers:** always `tabular-nums` so digits don't jump.

### Colours: light theme
Tailwind's **gray** scale (not slate) plus semantic colours:
| Use | Class |
|---|---|
| Page background | `bg-gray-50` (on `<html>` **and** `<body>`) |
| Cards, navbar, footer, inputs | `bg-white` + `border-gray-200` |
| Main text / secondary / muted | `text-gray-900` / `text-gray-600` / `text-gray-500` |
| Primary action, links, active tab | `blue-600` (hover `blue-700`) |
| Profit / loss | `text-green-600` / `text-red-600` |
| Subtle highlighted link strip | `rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-sm` with `text-blue-500 hover:text-blue-700 hover:underline` |

### Colours: dark theme (neutral black/gray, **no blue tint**)
Don't add `dark:` classes everywhere. Add a `.dark` class on `<html>` and **remap the Tailwind
colour variables** in `globals.css`:
```css
.dark {
  color-scheme: dark;
  --color-gray-50:#000000; --color-gray-100:#1a1a1a; --color-gray-200:#2a2a2a; --color-gray-300:#3d3d3d;
  --color-gray-400:#808080; --color-gray-500:#a3a3a3; --color-gray-600:#bdbdbd; --color-gray-700:#d4d4d4;
  --color-gray-800:#e5e5e5; --color-gray-900:#f2f2f2; --color-gray-950:#fafafa;
  --color-blue-50:#1f1f1f; --color-blue-300:#404040; --color-blue-500:#60a5fa; --color-blue-600:#3b82f6; --color-blue-800:#bfd4ff;
  --color-red-50:#1f1414; --color-red-100:#2b1818; --color-red-300:#5c2b2b; --color-red-600:#f05252; --color-red-700:#f87171;
  --color-green-50:#121f17; --color-green-100:#16261c; --color-green-600:#22a94f; --color-green-700:#4ade80;
  --color-amber-100:#2b2412; --color-amber-700:#fbbf24;
}
.dark .bg-white { background-color: #121212; }   /* cards, navbar, inputs */
.dark .text-black, .dark .hover\:text-black:hover { color: #f8fafc; }
```
- **Theme colour (phone status bar):** light `#ffffff`, dark `#121212`. The chart takes its colours from the theme
  (dark: bg `#121212`, text `#a3a3a3`, grid `#222222`).

### Theme toggle (required pattern)
1. **No-flash script:** `lib/theme-script.js` is a **plain module, without `"use client"`**, exporting `THEME_KEY`,
   `THEME_COLORS` and an inline `THEME_SCRIPT` string. Put it in `<head>` with
   `<script dangerouslySetInnerHTML={{__html: THEME_SCRIPT}} />` so the theme applies before the
   page paints.
   *(Fix learned: importing a string constant from a `"use client"` file into the server
   layout gives a client reference, not the string.)*
2. **Hook and setter:** `lib/theme.js` (client) has `useTheme()` (built on `useSyncExternalStore` + `MutationObserver`),
   `setTheme(t)` (toggles the class, saves to localStorage, updates the theme-color meta) and `syncThemeMeta`.
3. **Button:** `ThemeToggle`, an `h-8 w-8` bordered button showing 🌙 / ☀️, in the navbar.
4. **Default:** with no saved choice, follow `prefers-color-scheme`. Add `suppressHydrationWarning` on `<html>`.

### Layout & components
- **Navbar:**
  - `sticky top-0 z-40 border-b border-gray-200 bg-white`, **pinned on scroll**;
  - logo (app icon, 28 px) + name on the left; theme toggle and user menu on the right;
  - **phones:** keep logo, theme and sign-out on **one line**, with search on its own row below.
    Give buttons in the same row the **same height** (`h-8`).
- **Floating bottom nav (phones only):**
  - main links (e.g. Portfolio / Orders) sit in a rounded pill fixed above the bottom edge
    (`sm:hidden`, `bottom: calc(env(safe-area-inset-bottom) + 12px)`);
  - the active indicator is **one pill that slides** (CSS transform transition, ~300 ms
    ease-out) rather than snapping;
  - wrap `usePathname` in `<Suspense>` with a fallback when `cacheComponents` is on;
  - pad the body at the bottom on phones so content clears the bar.
- **Footer** (short, not lengthy):
  - **left:** app name + one-line disclaimer, e.g. "estimates only, not financial advice";
  - **right:** icon links to **GitHub** https://github.com/Deep0902, **LinkedIn**
    https://www.linkedin.com/in/deeprakesh/ and **Portfolio** https://deeprakesh.vercel.app/about
    (new tab, `rel="noopener noreferrer"`), plus "Built by Deep Rakesh";
  - **cross-links:** Backfolio ↔ Numerate link to each other through the subtle blue highlight strip, placed
    in the footer/navbar in Numerate and on the Orders and Stock pages in Backfolio.
- **Modals:** `z-50`, above the navbar's `z-40`.
- **Cards:** `rounded-xl border border-gray-200 bg-white p-4 sm:p-5`; labels in small caps style
  (`text-xs font-medium tracking-[0.16em] text-gray-600`).
- **Inputs:** full width, `border-gray-300 bg-white rounded-lg`, focus `border-blue-500 ring-2 ring-blue-100`,
  **number spinners hidden** in CSS.
- **Holdings tables:** company **name in blue as the link**, **symbol in black/gray below it**.
- **Data tables on phones:** let them scroll horizontally inside their card; never let them break the page width.

### Responsiveness
- **Mobile-first Tailwind:** design for phones and add `sm:`, `md:`, `lg:` and `xl:` upward. Check at roughly 360 px,
  768 px and 1280 px.
- **Grids:** `grid-cols-1 → min-[420px]:grid-cols-2 → 2xl:grid-cols-3`. Use `min-w-0` + `break-words` on
  cards with large numbers.
- **Header rows:** wrap (`flex-wrap gap-2`) instead of cramming buttons.
- **Safe areas:** `viewport = { themeColor: "#ffffff", viewportFit: "cover" }`, `bg-gray-50` on `<html>` so the
  area behind the phone's status bar and gesture bar matches the app in both themes.
- **Text size:** don't use invalid classes like `text-s`; use `text-sm` / `text-xs`.

### Animated numbers: CountUp
- **Base:** React Bits "Count Up", adapted, in `components/CountUp.jsx`, using `motion`.
- **Fixed-length tween, not a spring:** use `animate(value, to, { duration, ease: "easeOut" })`. React Bits'
  spring gets *more* damped as the duration shrinks, so lowering the duration barely sped it up.
- **One speed constant:** `export const COUNT_UP_SECONDS = 0.35;` is the default for every instance.
- **First value jumps into place:** no count-up from 0 when a page loads; only later changes animate.
- **Direct DOM writes:** write `textContent` straight to an empty span, and take a `format` prop so currency
  symbols, Indian digit grouping, +/− signs and % keep working.
- **Where to use it:** **only on values that refresh live**: prices, current value, unrealised P&L,
  today's P&L, change %. Not on static totals like "Total invested".
- **Lint rule:** keep the latest formatter in a ref, assigned inside `useLayoutEffect` (assigning
  `ref.current` during render fails the React Compiler lint).

### Number & money formatting
- **Currency:** INR with Indian grouping (`en-IN`), other currencies with their own symbol. Handle
  totals **per currency**; never add ₹ and $ together.
- **P&L text:** show a sign (+/−), colour it green or red, and add a % in brackets.

---

## 5. PWA (both apps)
- **Manifest:** `app/manifest.js(ts)` → `name`, `short_name`, `start_url: "/"`, `display: "standalone"`,
  `background_color` / `theme_color` `#ffffff`, and these icons:
  `/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/maskable-512.png` (`purpose: "maskable"`).
- **Service worker:** `public/sw.js` with a versioned cache name.
  - static files (`/_next/static/`, `/icons/`): **cache-first**;
  - pages: **network-first**, then the cached copy, then `/offline.html`;
  - `/api/*`: **never cached**.
- **Registering it:** a `RegisterSW` client component registers the worker **only in production**.
- **Offline page:** `public/offline.html` is self-contained with inline CSS, supports dark mode via
  `prefers-color-scheme`, and has a Retry button.
- **Metadata:** `appleWebApp: { capable: true, title, statusBarStyle: "default" }`, `icons.apple: "/icons/icon-180.png"`.
- **Reinstalling:** after an icon or colour change, tell Deep that installed apps keep the old icon and colours
  until they're reinstalled.

### Icons
- **Start from a clean SVG** (`public/icons/icon.svg`), then generate everything from it with
  `sharp` (it ships with Next): 180, 192, 512, a maskable 512 (artwork inside the 80 % safe
  zone on a full-bleed background), and a multi-size `favicon.ico`/`icon.ico` (16/32/48).
  **Never upscale a tiny `.ico`**: it comes out blurry.
- **Backfolio icon:** black background, white candlesticks.
- **Numerate icon:** slate circle `#34495e`, light coin stacks, white trend arrow.
- **iPhone icon (`icon-180`):** fill the corners with the background colour, because iOS adds its own mask.
- **Navbar logo:** use the SVG so it stays sharp.
- **Rasterising:** MuPDF ignores SVG gradients; for raster output use solid colours or sharp.

---

## 6. SEO (both apps)
- **Metadata API only:** a `metadataBase`, a title `template: "%s | <SiteName>"`, and per-page `title`,
  `description`, `keywords`, `alternates.canonical`, `openGraph` (`siteName`, `locale: "en_IN"`) and `twitter`.
  Keep these in one config file (`lib/site.js` with `SITE_NAME`, `SITE_URL`, `PAGES`, `pageMeta()`).
- **Google verification:** `verification: { google: "swYWBYzRd8DK9pNsdXamVLGlCI1aVnFioBJk-H4gqaA" }`.
- **Crawling files:** `app/sitemap.js` and `app/robots.js` (exclude `/login` and `/api`). `/login` gets `robots: noindex`.
- **Structured data:** JSON-LD on the home page (Organization + WebSite + WebApplication), and an `sr-only` `<h1>` when
  the visible heading is an `<h2>`.
- **Keywords:** include the brand name *and* the generic terms people search for.
- **Renaming an app:** change every name users can see (navbar, footer, titles, manifest,
  `appleWebApp`, JSON-LD, offline page, `package.json`, README), but **keep** localStorage keys,
  cookie names and DB names so existing users don't lose data. Note this in the README.

---

## 7. Past fixes → default rules

| # | What went wrong / was asked | Default rule now |
|---|---|---|
| 1 | Server crashed without `MONGODB_URI` (`TypeError … startsWith`) | DB is optional; check `dbEnabled` before touching Mongo. |
| 2 | Historical price failed for dates ~1 year back | `priceAt` with 1m→5m→1h→1d fallback, clamped to Yahoo limits. |
| 3 | Editing only the order time | Edit the **whole order** (date/time + quantity); re-price from history. No "initial amount" concept; P&L comes only from orders. |
| 4 | Reset didn't clear Today's P&L | Reset must clear every derived value; also offer **"Reset everything"** (all portfolios + watchlist). |
| 5 | Deleting orders / mixed currencies | Allow deleting orders (with history check); realised P&L **per currency**. |
| 6 | Guests forced to sign in | Guest mode on localStorage; sign-in UI hidden from guests. |
| 7 | `.js` components | Components and pages use `.jsx` (in JS projects). |
| 8 | App icon missing on Vercel/home screen | Provide favicon, `icon.svg`, `apple-icon`, manifest icons. |
| 9 | PWA status bar was blue | `theme-color` follows the theme; `viewportFit: "cover"`; `bg-gray-50` on `<html>`. |
| 10 | Navbar uneven/misaligned on phones | One-line top row, equal `h-8` buttons, search on its own row. |
| 11 | Cramped Portfolio header row | Wrap header rows; put the portfolio switcher on its own line. |
| 12 | Name and symbol order in holdings | Name (blue link) on top, symbol below. |
| 13 | Dark mode was blue-tinted | Neutral black/gray palette (section 4). |
| 14 | CountUp too slow / speed edits didn't stick | Time-based tween + one `COUNT_UP_SECONDS` constant. |
| 15 | Navbar scrolled away | Sticky navbar. |
| 16 | Bought date not visible | Stock page position box lists each buy's date, qty and price. |
| 17 | Mobile nav | Floating bottom bar with a sliding active indicator. |
| 18 | Theme script imported from a client file broke | Theme constants live in a plain module. |
| 19 | Lint: "Cannot access refs during render" | Assign refs in effects, not during render. |
| 20 | Blurry logo from a 32 px `.ico` | Redraw as SVG, then generate all sizes from it. |
| 21 | "No lint errors" request | Run ESLint on the whole project and fix even errors that were already there, as long as the fix is type-only or a safe cleanup. |
| 22 | `new Date()` in server footer under `cacheComponents` | Use static text or a client component. |

---

## 8. Checklist before saying "done"
- [ ] Only the requested changes were made; Deep's own edits are untouched.
- [ ] ESLint passes on the changed files (or the whole project, if asked).
- [ ] No build was run, and nothing was committed or pushed.
- [ ] Works in light **and** dark, on a phone (~360 px) and on desktop.
- [ ] Works with no env vars (guest mode).
- [ ] README updated with a short how-to-test flow.
- [ ] The final message says plainly what was **not** verified (e.g. "not tested in a browser").
