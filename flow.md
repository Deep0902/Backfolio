# Backfolio: flows and technical reference

This document contains the detailed user flows, manual test checklist, architecture,
API reference, deployment notes and limitations. For installation and the project
overview, see [README.md](README.md).

## User flows

The following flows describe what to expect when using Backfolio.

### Flow 0a: Trade as a guest

1. Open the app without signing in.
2. The Portfolio page opens directly.
3. A welcome pop-up explains search, holdings, watchlists and browser storage.
4. Buy, sell, edit orders, use the watchlist and reset as usual.
5. Everything is saved in the `stocksim-guest` localStorage key.
6. Refreshing keeps the data, and other tabs in the same browser stay in sync.
7. A different browser or incognito window starts with empty guest data.
8. The Orders page footer says "Saved in this browser."

Guest welcome pop-ups appear once per page per visit. They appear again after refresh,
and signed-in users do not see them.

### Flow 0: Sign in and sign out

1. Open `/login` directly.
2. Enter a wrong password. The app shows "Invalid user ID or password".
3. Enter `deep` / `deep`. The app opens the Portfolio page and shows the signed-in
   account.
4. Sign out to return to guest mode.
5. Guest and account data remain separate. Guest trades are not copied into an account,
   and account trades are not copied into browser storage.

### Flow 1: First visit

After signing in for the first time:

- every summary figure is ₹0.00;
- Holdings says "No holdings yet...";
- the Watchlist is empty.

### Flow 2: Search for a stock

1. Type a company name or symbol in the search bar.
2. Search runs after a short pause and lists Indian listings first.
3. Select a result by clicking or using the arrow keys and Enter.
4. The stock page opens and the search box clears.

Variations:

- gibberish produces "No stocks found";
- fast typing sends only one search after the pause;
- Escape or an outside click closes the dropdown;
- US symbols, such as `AAPL`, display prices in dollars.

### Flow 3: View stock details

On `/stock/<SYMBOL>`:

- the header shows the company, symbol, exchange, market status, price and daily change;
- the update time changes every five seconds;
- the chart supports 1D, 1W, 1M, 6M, 1Y and 5Y;
- key statistics show open, previous close, day range, 52-week range, volume,
  market cap, P/E, EPS, dividend yield, book value and price-to-book;
- a dash means the source has no value.

An unknown symbol shows a not-found message. If the price service is unavailable,
the app shows a load error while preserving previously loaded values.

### Flow 4: Buy shares

1. Open a stock page and use the Buy tab.
2. Enter a whole-number quantity.
3. Check the estimated value.
4. Click the Buy button.
5. The app shows a success message, resets quantity to 1 and adds a Your position box.
6. The order appears in Order History with its exact timestamp.

There is no cash balance or spending limit.

### Flow 5: Buy more of an existing holding

Buying more shares updates the weighted average price and invested amount. The position
shows the number of buys and the date, time, quantity and price of each purchase.

### Flow 6: Sell shares

1. Open a stock you own and select Sell.
2. "You hold" shows the available quantity.
3. Use Max to fill the complete holding or enter a smaller whole number.
4. Click Sell.
5. The position shrinks or disappears.
6. The sale profit or loss moves into Realised P&L.

The average price of remaining shares does not change.

### Flow 7: Rejected trades

| Attempt | Expected result |
|---|---|
| Sell more shares than held | "You only hold N shares..." |
| Sell a stock not owned | "You only hold 0 shares..." |
| Enter 0, a negative number or a decimal | "Quantity must be a whole number of 1 or more." |
| Leave quantity empty | Buy/Sell button is disabled |
| Trade before a live price arrives | Buy/Sell button is disabled |

Rejected trades do not change holdings.

### Flow 8: Track portfolio P&L

The Portfolio page shows:

- **Total invested:** cost of current holdings;
- **Current value:** holdings at current live prices;
- **Unrealised P&L:** current value minus invested;
- **Today's P&L:** today's change for existing holdings plus today's buys and sells;
- **Realised P&L:** profit or loss locked in by sells;
- **Overall P&L:** realised plus unrealised.

The holdings table shows quantity, average price, live price, invested amount,
current value, P&L and day P&L.

Figures update every five seconds while the tab is visible. Currencies are shown
separately, so rupees and dollars are never added together.

### Flow 9: Watchlist

1. On a stock page, click Add to watchlist.
2. The button changes to Watching.
3. The stock appears on the Portfolio page with live price and daily change.
4. Click the stock symbol to open it, or remove it from the Watchlist.

### Flow 10: Order history

The Orders page shows all orders newest first, including timestamp, stock, side,
quantity, price and value.

- Filter by symbol.
- Filter to buys or sells.
- Export all visible orders to `orders_YYYY-MM-DD.csv`.

### Flow 10a: Edit an order

1. Click Edit on an order.
2. Change its date, time and/or quantity.
3. Save the change.
4. The app checks the historical market price and recalculates the portfolio.
5. The order receives an edited tag and shows the candle time used.

The app uses the finest available historical candle:

1. one-minute candles for the last 30 days;
2. five-minute candles for the last 60 days;
3. hourly candles for the last two years;
4. daily candles as a final fallback.

Changes are refused when:

- the selected time is in the future;
- no price data exists for that time;
- quantity is invalid;
- the edit would make a sell occur before enough shares were held.

### Flow 10b: Delete an order

1. Click Delete and confirm.
2. The order disappears and all portfolio calculations are rebuilt.
3. Deleting a buy required by a later sell is refused.
4. Cancel makes no change.

### Flow 11: Market closed

Outside market hours, Backfolio shows a closed, pre-market or after-hours badge.
The price remains at its last available value, but simulated trading remains available.
Orders fill at the last available price.

NSE hours are 9:15 AM to 3:30 PM IST on weekdays.

### Flow 12: MongoDB persistence

With account sign-in:

1. Make trades.
2. Refresh or reopen the browser.
3. Sign in from another browser or device.
4. The same portfolio and order history appear.

In the `stock-simulator` database:

- `orders` contains one document per trade;
- `users` contains watchlists and portfolio metadata.

### Flow 13: Reset

From Portfolio:

- **Reset** clears the active portfolio's holdings and orders but keeps the watchlist
  and other portfolios.
- **Reset everything** clears every portfolio and order, removes the watchlist and
  creates one empty Portfolio 1.

Cancel makes no change.

### Flow 13a: Multiple portfolios

1. Use the Portfolio dropdown to create a new portfolio.
2. Give it a unique name.
3. Trades and orders belong only to the active portfolio.
4. Rename or delete portfolios from the dropdown.
5. The last portfolio cannot be deleted.
6. The active portfolio is remembered.
7. The watchlist is shared across portfolios.

Existing account and guest data is upgraded automatically so earlier orders become
Portfolio 1.

### Flow 13b: Theme

- the theme button switches between light and dark mode;
- the choice is stored in localStorage;
- without a saved choice, the app follows the device setting;
- the theme is applied before React loads to avoid a white flash;
- PWA status-bar colours follow the active theme.

### Flow 13c: Smooth number updates

Live prices and P&L values glide to new values instead of jumping. The animation length
is controlled by `COUNT_UP_SECONDS` in `src/components/CountUp.jsx`.

Opening a page shows the real values immediately. Figures that do not change with
prices, such as invested amount or average price, do not animate.

### Flow 13d: Phone layout

Below 640 px:

- the top bar keeps the logo, theme button and account controls on one line;
- the search bar is placed on the line below;
- a floating bottom navigation bar provides Portfolio and Orders;
- the bottom bar disappears on stock pages;
- footer content stays above the bottom bar;
- installed PWA status and gesture-bar areas match the theme.

### Flow 14: Offline and network problems

- hidden tabs pause price polling and resume when visible;
- connection loss keeps the last prices and retries every five seconds;
- Yahoo unavailable results in empty search or chart data;
- saved account and guest data remain unaffected.

### Flow 15: Install as an app

The service worker is active only in a production build.

```powershell
npm run build
npm start
```

1. Open the app in Chrome or Edge.
2. Use the address-bar install icon or browser menu.
3. On a phone, use Add to Home screen.
4. In DevTools, switch Network to Offline and reload.
5. Previously visited pages can open from cache; new pages show the offline screen.

Prices, trades and login are never cached.

## Quick test checklist

- [ ] Guest mode opens the Portfolio page without sign-in
- [ ] Wrong password is rejected and `deep` / `deep` works
- [ ] Guest data survives refresh and remains browser-local
- [ ] Sign-in account data appears and sign-out restores guest data
- [ ] Search finds `infosys` and opens `INFY.NS`
- [ ] Chart ranges 1D, 1W, 1M, 6M, 1Y and 5Y all render
- [ ] Buy, buy more and sell update holdings and P&L
- [ ] Selling more than the holding is refused
- [ ] Add/remove a watchlist item
- [ ] Orders show timestamps and CSV export works
- [ ] Edit an order's time and quantity and verify the historical price
- [ ] Delete an order and verify P&L recalculation
- [ ] Delete a buy needed by a later sell is refused
- [ ] Create, rename and switch multiple portfolios
- [ ] Reset clears only the active portfolio
- [ ] Reset everything clears all portfolios and the watchlist
- [ ] Light/dark theme survives refresh
- [ ] Mobile layout and bottom navigation work
- [ ] Production build installs as a PWA
- [ ] Offline screen appears when a new page is requested offline
- [ ] MongoDB account data survives refresh and another device

## Technical reference

### Market data

Backfolio uses `yahoo-finance2` for NSE, BSE and US market data. Yahoo is called only
from server-side API routes, avoiding browser CORS restrictions. Short server caches
reduce requests to the free source.

| Route | Purpose | Cache |
|---|---|---|
| `GET /api/quote?symbols=A,B` | Live quotes for up to 50 symbols | 3 seconds |
| `GET /api/search?q=text` | Symbol search | 60 seconds |
| `GET /api/chart?symbol=X&range=1M` | Price history | 30 seconds for 1D, 5 minutes otherwise |

### Application APIs

Public routes:

| Route | Purpose |
|---|---|
| `POST /api/auth/login` | Start a session |
| `GET /api/price-at?symbol=X&time=ISO` | Look up a historical price |

Account routes require sign-in:

| Route | Purpose |
|---|---|
| `POST /api/auth/logout` | End the session |
| `GET /api/auth/me` | Return the current user |
| `GET /api/portfolio` | Read watchlist and orders |
| `POST /api/portfolio/reset` | Reset active or all portfolios |
| `POST /api/portfolios` | Create a portfolio |
| `PATCH /api/portfolios` | Activate or rename a portfolio |
| `DELETE /api/portfolios` | Delete a portfolio |
| `GET /api/orders` | Read orders |
| `POST /api/orders` | Place a trade |
| `DELETE /api/orders/:id` | Delete an order |
| `PATCH /api/orders/:id` | Edit and re-price an order |
| `POST /api/watchlist` | Add or remove a watchlist item |

### Authentication

The current demo authentication uses `deep` / `deep`, stored in `src/lib/session.js`.
The session is sealed by iron-session and stored in the `stocksim-session` cookie.

This is intentionally simple and suitable for a demo. It is not a production
authentication system. A public service should replace it with hashed credentials,
account creation, password reset and appropriate security controls.

### MongoDB data

The database name comes from `DB_NAME`. Data is stored as plain documents.

| Collection | Document |
|---|---|
| `users` | User, watchlist, portfolios, active portfolio and creation date |
| `orders` | User, portfolio, symbol, side, quantity, price, value and timestamp |

The server fetches the live price during a trade. The browser sends only symbol, side
and quantity. Holdings and P&L are calculated from the order list using average cost.

### PWA

- `src/app/manifest.js` creates `/manifest.webmanifest`;
- `public/sw.js` provides cache behavior;
- `src/components/RegisterSW.jsx` registers the worker in production;
- `/api/*` requests are never cached;
- static assets use cache-first behavior;
- pages use network-first behavior with cached fallback;
- `public/offline.html` displays the offline screen.

### Project structure

```text
src/
  app/
    layout.jsx                 App frame, metadata and navigation
    page.jsx                   Portfolio dashboard
    portfolio/page.jsx         Portfolio dashboard route
    stock/[symbol]/page.jsx    Stock details and trade panel
    orders/page.jsx            Order history
    login/page.jsx             Demo sign-in
    api/                       Server-side market and account routes
  components/                  UI components
  lib/
    yahoo.js                   Yahoo client and cache
    db.js                      MongoDB connection
    session.js                 iron-session settings
    store.js                   Guest/account state
    portfolio.js               Account queries
    history.js                 Order validation
    site.js                    SEO metadata
public/
  Backfolio1.png              Portfolio screenshot
  Backfolio2.jpg              Stock page screenshot
  sw.js                      Service worker
  offline.html               Offline fallback
```

### Tech stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- MongoDB official Node.js driver
- iron-session 9
- lightweight-charts 5
- yahoo-finance2
- Motion

### SEO and Search Console

- Next.js Metadata API generates server-rendered tags.
- `src/lib/site.js` contains page titles and descriptions.
- `/sitemap.xml` and `/robots.txt` are generated by Next.js routes.
- `/login` is excluded from indexing.
- `NEXT_PUBLIC_SITE_URL` controls canonical URLs and Open Graph URLs.
- Google verification is configured in `src/app/layout.jsx`.

After deploying:

1. verify the domain in Google Search Console;
2. submit `/sitemap.xml`;
3. check structured data with Google's Rich Results Test.

### Deployment

For Vercel:

1. import the GitHub repository;
2. set `MONGODB_URI`, `DB_NAME`, `SESSION_SECRET` and `NEXT_PUBLIC_SITE_URL`;
3. deploy;
4. verify guest mode, sign-in, persistence, PWA installation and SEO routes.

For MongoDB Atlas:

1. create a database user;
2. allow the Vercel deployment to connect;
3. copy the Node.js connection URI;
4. percent-encode special characters in the password.

Avoid `0.0.0.0/0` for sensitive production systems where a private integration or
restricted network configuration is available.

### Limitations

- market orders only;
- no brokerage fees or taxes;
- no limit or stop orders;
- Yahoo Finance is an unofficial source and may be delayed or unavailable;
- the demo authentication is not a complete account system;
- this is educational software, not investment advice.
