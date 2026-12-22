# Backfolio

Backfolio is a free, browser-based paper-trading stock simulator. It uses live NSE,
BSE and US market data so you can practise buy-and-sell decisions with virtual money,
track portfolio P&L and test historical trade dates without risking real funds.

> Backfolio was formerly named StockSim. Existing browser-storage keys, the session
> cookie and database name remain compatible with older installations.

## Try it

- **Live app:** https://back-folio.vercel.app/
- **Repository:** https://github.com/Deep0902/Backfolio
- **Case study:** https://deeprakesh.vercel.app/portfolio/backfolio

## Screenshots

### Portfolio dashboard

The dashboard brings holdings, invested value, current value, unrealised P&L,
today's P&L, realised P&L, watchlist and multiple portfolios together.

![Backfolio portfolio dashboard](public/Backfolio1.png)

### Stock details and paper trading

Search for an NSE, BSE or US stock to view its chart, key statistics, market status
and simulated Buy/Sell panel.

![Backfolio stock details and trade panel](public/Backfolio2.jpg)

## What you can do

- Search NSE, BSE and US stocks by name or symbol.
- View live quotes, charts and key statistics.
- Place instant simulated market orders with virtual money.
- Track holdings, invested value, current value (green or red for profit or loss) and P&L.
- See today's P&L in rupees and as a %, for each holding and in total.
- Use multiple named portfolios with separate orders and holdings.
- Edit historical order timestamps and quantities, with automatic re-pricing.
- Sort the Holdings and Orders tables by any column (click a header; click again to reverse).
- Export order history to CSV.
- Maintain a shared watchlist.
- Set an optional stop loss and target per holding; the row and a small bar shade from red (near the stop loss) to green (near the target) as the price moves.
- Trade as a guest in browser storage or sign in for MongoDB-backed persistence.
- Install the app as a PWA and use it with an offline fallback.
- Switch between light and dark themes.
- Use the responsive desktop and phone layouts.

Backfolio is an educational simulator, not investment advice. It does not involve
real money, brokerage or a broker connection.

## How it works

### Guest mode

Guest mode is available without configuration. Portfolio data is stored in the
browser's `localStorage` under `stocksim-guest`, and it remains available after a
refresh.

### Account mode

Account mode requires MongoDB and a session secret. Signed-in portfolios are saved
in MongoDB and can be opened from another browser or device.

This is a demo credential, not a complete production authentication system.

### Supported stock symbols

| Market | Format | Example |
|---|---|---|
| NSE | `SYMBOL.NS` | `RELIANCE.NS`, `TCS.NS` |
| BSE | `SYMBOL.BO` | `500325.BO` |
| US | `SYMBOL` | `AAPL`, `MSFT` |

The search bar usually finds the correct symbol, so you do not need to type it manually.

## Requirements

- Node.js **20.9.0 or later**
- npm
- MongoDB Atlas or a local MongoDB server for account mode
- A modern browser for PWA features

MongoDB is optional for guest-only use.

## Local setup

### 1. Clone the repository

```powershell
git clone https://github.com/<github-username>/Stock-Simulator.git
cd Stock-Simulator
```

### 2. Install dependencies

```powershell
npm ci
```

### 3. Create environment configuration

Create `.env` in the project root:

```env
# Required for account mode
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/

# Database name
DB_NAME=stock-simulator

# Random secret with at least 32 characters
SESSION_SECRET=<random-secret-at-least-32-characters>

# Optional locally; recommended in production
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

To run guest-only mode, omit `MONGODB_URI` and `SESSION_SECRET`. The app will still
work, but account sign-in will be unavailable.

Generate a session secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env` or a real MongoDB credential.

### 4. Start the development server

```powershell
npm run dev
```

Open `http://localhost:3000`.

### 5. Run production checks

```powershell
npm run lint
npm run build
npm start
```

The project currently has no automated test script. Use the manual checklist in
[flow.md](flow.md#quick-test-checklist).

## GitHub repository setup

### Repository details

In GitHub → **Settings → General → About**:

- **Description:** use the short description in this README.
- **Website:** the production deployment URL.
- **Topics:** `nextjs`, `react`, `javascript`, `tailwindcss`, `mongodb`,
  `paper-trading`, `stock-simulator`, `virtual-trading`, `nse`, `bse`, `pwa`.
- **Social preview:** upload a dashboard screenshot at 1280×640.
- **Issues:** enable.
- **Discussions:** optional.

### License

Add a `LICENSE` file before presenting the repository as open source. MIT is a common
choice for a permissive public project. Fill in the copyright year and owner.

### Branch protection

Protect `main` in GitHub → **Settings → Branches**:

- require pull requests before merging;
- require a review if multiple contributors will use the repository;
- require status checks after adding CI;
- disallow force pushes and branch deletion.

Enable Dependabot alerts, security updates and secret scanning in
**Settings → Security & analysis**.

### GitHub Actions

The project does not currently contain a CI workflow. A basic workflow should run:

```powershell
npm ci
npm run lint
npm run build
```

## Deployment

The recommended deployment is Vercel with MongoDB Atlas.

### 1. Create the MongoDB database

1. Create an Atlas cluster.
2. Create a database user with read/write access.
3. Add the deployment IP/network in Atlas Network Access.
4. Copy the Node.js connection URI.
5. Replace `<username>`, `<password>` and `<cluster-host>`.
6. Percent-encode special characters in the password.

The app creates the `users` and `orders` collections when needed.

### 2. Import the repository in Vercel

1. Select **Add New → Project → Import Git Repository**.
2. Select `Stock-Simulator`.
3. Keep the Next.js framework preset.
4. Use `npm ci` for installation and `npm run build` for the build.
5. Add the production environment variables:

| Variable | Value |
|---|---|
| `MONGODB_URI` | Production MongoDB URI |
| `DB_NAME` | `stock-simulator` |
| `SESSION_SECRET` | A random secret of at least 32 characters |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-production-domain>` |

### 3. Verify the deployment

After deployment:

- test guest trading;
- confirm MongoDB persistence;
- test PWA installation;
- open `/sitemap.xml` and `/robots.txt`;
- set `NEXT_PUBLIC_SITE_URL` to the exact production domain and redeploy.

Use a separate preview database or omit account configuration for preview deployments.

## Create a release

The current package version is `0.1.1`.

1. In GitHub, open **Releases → Draft a new release**.
2. Choose **Create new tag: `v0.1.1`**.
3. Select the `main` branch as the target.
4. Use the title `Backfolio v0.1.1`.
5. Add release notes describing the features and requirements.
6. Mark it as a pre-release if it is still being stabilized.
7. Publish the release.

Suggested release notes:

```markdown
## Backfolio v0.1.1

A paper-trading stock simulator for NSE, BSE and US stocks with live market data,
virtual portfolios, P&L tracking, order history, historical order editing,
watchlists and installable PWA support.

### Requirements
- Node.js 20.9+
- MongoDB optional for account mode

### Notes
- Market data uses Yahoo Finance's unofficial API
- Educational use only; no real money or investment advice
```

GitHub provides source ZIP/TAR archives automatically. Binary assets are not required
for this web application.

## Project details

### Tech stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- MongoDB official Node.js driver
- iron-session
- lightweight-charts
- yahoo-finance2
- Motion

### Data and market prices

Market data is retrieved from Yahoo Finance through server-side API routes. Prices
can be delayed or unavailable because Yahoo Finance's API is unofficial.

The server fetches the live price during a trade, then stores the order in MongoDB.
Holdings and P&L are calculated from the order list. Rupees and dollars are shown
separately.

### PWA

The production service worker caches static assets and pages, but never caches API
requests, prices, trades or login responses. The app provides an offline fallback
screen and can be installed on desktop or mobile.

### SEO

The app uses Next.js Metadata API, generated sitemap and robots routes, canonical
URLs and page-specific descriptions. Set `NEXT_PUBLIC_SITE_URL` to the production
domain for correct canonical and Open Graph URLs.

For the detailed user flows, manual testing checklist, API routes, architecture and
deployment notes, see [flow.md](flow.md).

## Short project description

> Backfolio is a free paper-trading stock simulator for practising NSE, BSE and US
> stock trades with live market prices, virtual portfolios, P&L tracking, order
> history, watchlists and installable PWA support. No real money is involved.

## Long project description

> Backfolio is a browser-based paper-trading platform for practising stock-market
> trading without risking real money. It combines live NSE, BSE and US market data
> with virtual buy-and-sell orders, multiple portfolios, real-time P&L tracking,
> holdings, watchlists, historical order editing, CSV export, guest mode and optional
> MongoDB-backed cross-device accounts.
>
> Built with Next.js 16, React 19, Tailwind CSS 4, MongoDB and a PWA architecture,
> Backfolio provides an educational environment for experimenting with trades,
> learning portfolio calculations and testing trading ideas. It supports browser-only
> guest portfolios and persistent signed-in accounts on desktop and mobile.
