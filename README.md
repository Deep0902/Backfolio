# Backfolio: paper-trading stock simulator

> **Name:** the app was renamed from StockSim to Backfolio. The browser storage keys
> (`stocksim-guest`, `stocksim-theme`), the `stocksim-session` cookie and the database name are
> kept on purpose, so existing guest portfolios, theme choices and sign-ins keep working.

Backfolio is a web app for practising stock trading with **virtual money and live market
prices**. You can search any NSE, BSE or US stock, see its price chart and key statistics,
buy and sell shares, and track your portfolio's profit and loss as prices change. Every order
is logged with its exact date and time.

You can start trading straight away as a **guest**: your data is kept in this browser
(localStorage). **Sign in** to keep your account and orders in **MongoDB**, so you can use it
from any device. It can also be **installed as an app** (PWA) on desktop and phone.
No real money or broker is involved.

---

## 1. Getting started

**Requirements:** Node.js 20 or later and a MongoDB database (local or MongoDB Atlas).

Create a `.env` file in the project folder:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/   # your connection string
DB_NAME=stock-simulator
SESSION_SECRET=<any random text, at least 32 characters>
```

The app creates its collections (`users`, `orders`) automatically.

```powershell
cd D:\Code\Python\Stocks\stock-simulator
npm install        # first time only
npm run dev        # development server
```

Open **http://localhost:3000** and sign in with **User ID `deep`, password `deep`**.

To run an optimised production build instead:

```powershell
npm run build
npm start
```

---

## 2. What the app does

| Area | What you get |
|---|---|
| **Live prices** | Prices refresh every 5 seconds while the tab is open, and pause when the tab is hidden |
| **Search** | Find stocks by name or symbol. It searches as you type (after a short pause) and lists Indian stocks first |
| **Stock page** | Live price, today's change, market status, price chart (1D to 5Y), key statistics, Buy/Sell panel, your position |
| **Paper trading** | Market orders filled instantly at the live price. No cash balance or spending limit: buy as much as you like |
| **Portfolio** | Total invested, current value, unrealised, realised and today's P&L, holdings table, watchlist |
| **Multiple portfolios** | Separate portfolios (e.g. "Long term", "Ideas") so holdings never mix. Everyone starts with **Portfolio 1** |
| **Light / dark theme** | 🌙 / ☀️ button in the top bar; remembered per browser, follows the device setting by default |
| **Smooth live numbers** | Prices and P&L that refresh every 5 s glide to the new value (React Bits Count Up) instead of jumping |
| **Order history** | Every buy and sell with date and time, filters, CSV export, and **editable orders** (date, time and quantity; re-priced at the real market price) |
| **Guest or signed in** | Trade without signing in (data in this browser), or sign in with iron-session (data in MongoDB) |
| **Installable app** | PWA: install on desktop or phone, with an offline screen when there's no internet |

### Pages

| URL | Page |
|---|---|
| `/` | Home: portfolio dashboard (SEO landing page) |
| `/portfolio` | Portfolio dashboard |
| `/stock/<SYMBOL>` | Stock details and trading, e.g. `/stock/TCS.NS`, `/stock/AAPL` |
| `/orders` | Order history |
| `/login` | Sign in |

### Stock symbols

| Market | Format | Example |
|---|---|---|
| NSE (India) | `SYMBOL.NS` | `RELIANCE.NS`, `TCS.NS` |
| BSE (India) | `SYMBOL.BO` | `500325.BO` |
| US | `SYMBOL` | `AAPL`, `MSFT` |

You rarely need to type these, because the search bar finds them for you.

---

## 3. User flows

Each flow lists the steps and what you should see, so you can follow along and check
the app works.

### Flow 0a: Trade as a guest (no sign-in)
1. Open http://localhost:3000 without signing in. **Expected:** the Portfolio page opens
   straight away. There's **no Sign in button or any sign-in hint** anywhere for guests.
   A **welcome pop-up** explains the page (search, holdings, watchlist, saved in this
   browser). Click **OK, got it**, press Esc or click outside it to close it.
   - Open **Orders**. **Expected:** a similar pop-up explains filters, edit, delete and CSV.
   - Go back and forth between the pages. **Expected:** each pop-up shows only once.
   - **Refresh** the page. **Expected:** the pop-up shows again (closing it isn't remembered).
   - Signed-in users never see these pop-ups.
2. Buy, sell, edit orders, use the watchlist and reset, exactly as when signed in.
3. **Expected:** everything is saved in this browser only (localStorage key `stocksim-guest`).
   Refreshing keeps it, and other tabs of the same browser stay in sync. Nothing is sent to
   MongoDB. A different browser or an incognito window starts empty.
4. The Orders page footer says "Saved in this browser."

### Flow 0: Sign in and sign out
1. Go to **http://localhost:3000/login** directly. This is the only way to reach Sign in;
   no link or button points to it.
2. Enter a wrong password. **Expected:** "Invalid user ID or password", and you stay on the page.
3. Enter **`deep` / `deep`**. **Expected:** you land on the Portfolio page, and the top bar shows
   **👤 deep** and **Sign out**.
   The data shown is now your **account** data from MongoDB.
4. Click **Sign out**. **Expected:** you're back on the Portfolio page as a guest, and your
   earlier guest data (if any) is shown again.
5. **Guest and account data are separate:** guest trades are not copied into your account when
   you sign in, and account trades never go into the browser's guest storage.

### Flow 1: First visit
1. Sign in for the first time.
2. **Expected:** the Portfolio page shows every figure at ₹0.00, "No holdings yet…" in Holdings, and an empty Watchlist.

### Flow 2: Search for a stock
1. Click the search bar at the top and type `reliance`.
2. **Expected:** after a short pause (about 0.35 s) a dropdown lists matching stocks, NSE/BSE
   listings first, each with its exchange.
3. Choose a result in either of these ways:
   - click it, or
   - use the **↑ / ↓** keys and press **Enter**.
4. **Expected:** the stock page for `RELIANCE.NS` opens and the search box clears.

Variations:
- **Gibberish** (e.g. `zzqxv`): you see "No stocks found".
- **Typing fast:** only one search is sent, after you pause (debouncing).
- **Esc** or a click outside the search box closes the dropdown.
- **US stock:** search `apple` and pick `AAPL`. Prices show in $.

### Flow 3: View a stock's details
On a stock page (e.g. `/stock/TCS.NS`):
1. **Header:** company name, symbol and exchange, the **market badge** (Market open /
   Pre-market / After hours / Market closed), the live price, and today's change in money and %
   (green if up, red if down).
2. **"Updated hh:mm:ss"** under the watchlist button changes every 5 seconds.
3. **Chart:** opens on **1D**. Click **1W / 1M / 6M / 1Y / 5Y** to change the period. The line
   is green if the price rose over that period and red if it fell. On 1D, the last point follows
   the live price.
4. **Key statistics:** open, previous close, day high and low, a 52-week range bar (the blue
   marker shows where today's price sits), volume, average volume, market cap, P/E, EPS,
   dividend yield, book value and price-to-book. A "—" means Yahoo has no value for it.

Variations:
- **Unknown symbol:** open `/stock/NOTREAL`. **Expected:** after a moment, "Stock "NOTREAL" not
  found" with a hint about `.NS` / `.BO` and a link back to the portfolio.
- **Price service down:** **Expected:** "Could not load SYMBOL."

### Flow 4: Buy shares
1. On a stock page the trade panel starts on the **Buy** tab.
2. Enter a quantity, e.g. `10`. There's no cash limit.
3. Check **Estimated value** (quantity × market price).
4. Click **Buy TCS.NS**.
5. **Expected:**
   - green message "Bought 10 × TCS.NS at ₹…", and the quantity resets to 1;
   - a **Your position** box appears below with shares, average price, invested amount,
     current value and P&L;
   - the order appears on the Orders page with the exact time.

### Flow 5: Buy more of a stock you already own (averaging)
1. Buy 10 shares, then later buy 5 more at a different price.
2. **Expected:** Your position shows **15 shares**, and under it **"Purchased in 2 buys"**
   with each buy's date and time, quantity and price. A single buy shows **"Purchased on"**
   with its date. The average price is the weighted
   average of both buys. Invested = the total paid.

### Flow 6: Sell shares
1. On a stock you own, click the **Sell** tab.
2. "You hold: N" shows your shares, and **Max** fills in all of them.
3. Enter a quantity and click **Sell**.
4. **Expected:**
   - red-tab confirmation "Sold … at ₹…";
   - the position shrinks, or disappears if you sold everything;
   - the profit or loss of that sale moves into **Realised P&L** on the Portfolio page;
   - the average price of any remaining shares doesn't change.

### Flow 7: Trades the app refuses
| Try this | Expected message |
|---|---|
| Sell more shares than you hold, or sell a stock you don't own | "You only hold N shares of SYMBOL." |
| Quantity 0, negative, or a decimal (e.g. 1.5) | "Quantity must be a whole number of 1 or more." |
| Empty quantity | The Buy/Sell button is greyed out |
| Price still loading | The button is greyed out until a live price arrives |

None of these change your holdings.

### Flow 8: Track the portfolio and P&L
1. Go to **Portfolio** (top bar or logo).
2. **Summary cards:**
   - **Total invested:** what your current holdings cost.
   - **Current value:** holdings at live prices.
   - **Unrealised P&L:** current value − invested, in money and %.
   - **Today's P&L:** only what happened today: value now − (shares held before today ×
     yesterday's close) − today's buys + today's sells. Shares bought today count from their
     buy price, so buying right after a reset starts at about ₹0, not at today's whole move.
   - **Realised P&L:** profit or loss already locked in by selling.
3. **Overall P&L** = realised + unrealised, shown under the cards.
4. **Holdings table:** each stock with quantity, average price, live price (LTP), invested,
   current value, P&L (money and %) and day P&L. Click a symbol to open its page.
5. **Expected:** the figures update every 5 seconds while the market is open ("Live · updated …").

### Flow 9: Watchlist
1. On any stock page click **☆ Add to watchlist**. It changes to **★ Watching**.
2. On the Portfolio page, the Watchlist shows the stock's live price and today's % change.
3. Click the symbol to open the stock, or **✕** to remove it. Clicking **★ Watching** on the
   stock page also removes it.

### Flow 10: Order history
1. Click **Orders** in the top bar.
2. **Expected:** every order, newest first, with date and time (to the second), stock, BUY/SELL
   tag, quantity, price and value.
3. **Filter by symbol:** type part of a symbol, e.g. `tcs`.
4. **Buys / Sells:** use the dropdown to show one type only.
5. **Export CSV:** downloads `orders_YYYY-MM-DD.csv` with all orders, including the ISO
   timestamp and order ID. It opens in Excel.

### Flow 10a: Edit an order (date, time and quantity)
1. On the Orders page, click **Edit** on any order.
2. Change the date and time (it can't be in the future) and/or the quantity, then click **Save**.
3. **Expected:** "Checking price…", then a green message such as *"TCS.NS BUY updated: 15
   shares on …. Price ₹3,450.00 → ₹3,312.40 (market price at …). P&L recalculated."*
   - The order now shows the new time, quantity, the real market price at that moment, the
     new value, and an **edited** tag (hover it to see the exact candle time used).
   - Average price, holdings and realised/unrealised P&L on the Portfolio page are worked out
     again from all orders, so the old figures are fully replaced.
4. **How the price is picked:** the closing price of the last market candle at or before your
   chosen time. If the market was closed (night, weekend or holiday), that's the last price
   before it closed. It uses the finest candles Yahoo still keeps for that date: 1 minute
   (last 30 days), 5 minutes (last 60 days), 1 hour (last 2 years), then daily. If a finer
   level fails or has no data for that stock, it automatically falls back to the next one.
5. **Refused, nothing changed:**
   - a future date;
   - no price data for that time (e.g. before the stock was listed);
   - quantity 0, negative or a decimal;
   - any change that leaves a sell selling more shares than you held at that time, e.g. a sell
     moved before its buy, or a buy reduced below what a later sell needs
     (*"…selling more shares than you held then"*).

### Flow 10b: Delete an order
1. On the Orders page, click **Delete** (red, next to **Edit**) and confirm.
2. **Expected:** the order disappears, and holdings, average price and all P&L figures on the
   Portfolio page are recalculated without it.
3. **Refused, nothing changed:** deleting a buy that a later sell depends on (e.g. delete the
   only buy of a stock you later sold) shows *"Can't delete: … selling more shares than you
   held then."* Delete the sell first, then the buy.
4. Clicking **Cancel** on the confirmation changes nothing.

### Flow 11: Market closed or outside trading hours
1. Open a stock outside its market's hours (NSE: 9:15 am – 3:30 pm IST, weekdays).
2. **Expected:** the badge shows **Market closed** (or Pre-market / After hours) and the price
   stays still.
3. You can still trade. Orders fill at the last available price, because this is a simulation.

### Flow 12: Data persistence (MongoDB)
1. Make a few trades, then refresh the page or close and reopen the browser.
2. **Expected:** holdings, watchlist and orders are all still there.
3. Sign in from a **different browser, an incognito window or another device**. **Expected:**
   the same portfolio and orders appear, because they're stored in MongoDB.
4. In MongoDB (Atlas or Compass) open the `stock-simulator` database. **Expected:** `orders`
   has one document per trade, `users` holds your watchlist.
   All of it is stored as plain, readable data.
5. With two tabs open, a trade in one tab shows up in the other after you refresh it.

### Flow 13: Reset the portfolio
1. Portfolio page → **Reset** (top right) → confirm.
2. **Expected:** the **current portfolio's** holdings and orders are cleared, and every figure
   (including Today's P&L) is back to ₹0. Other portfolios and the watchlist are kept.
3. **Reset everything** (red button) → confirm. **Expected:** every portfolio and its orders,
   and the watchlist, are deleted. You're left with one empty **Portfolio 1**.
4. Buy a stock right after resetting. **Expected:** Today's P&L starts near ₹0 and only moves
   with the price from your buy price.
5. Clicking **Cancel** on either confirmation changes nothing.

### Flow 13a: Multiple portfolios
1. The **Portfolio** dropdown is at the top of the Portfolio and Orders pages, and in the
   trade panel on stock pages. New users (and guests) start with **Portfolio 1**.
2. Click **+ New**, type a name (e.g. `Ideas`) → OK. **Expected:** it becomes the active
   portfolio and is empty.
3. Buy a stock. **Expected:** it appears only in `Ideas`. Switch back to Portfolio 1 with the
   dropdown. **Expected:** the stock isn't there; holdings, P&L and orders change completely.
4. Everything follows the active portfolio: holdings, P&L, Orders page, CSV export, edit,
   delete, Reset, and the trade panel (buys and sells go into it; "You hold" counts only it).
   You can't sell shares that are held in a different portfolio.
5. **Rename** changes the name (names must be unique). **Delete** removes the portfolio and all
   its orders after a confirmation; it's disabled when only one portfolio is left.
6. The active portfolio is remembered (in MongoDB when signed in, in this browser for guests).
   The watchlist is shared by all portfolios.
7. **Existing data:** accounts and guest data from before this feature are upgraded
   automatically. All earlier orders appear in **Portfolio 1**; nothing is lost.

### Flow 13b: Light and dark theme
1. Click **🌙** in the top bar. **Expected:** the whole app, including the chart, switches to a neutral dark
   theme (black page, dark-gray panels, gray text);
   the button becomes **☀️**.
2. Refresh, or open another page. **Expected:** it stays dark, with no white flash on load.
3. With no choice saved, the app follows the phone/computer's light/dark setting.
4. In the installed app (PWA), the phone's status bar follows the theme too.

### Flow 13c: Smooth number updates
1. Open the Portfolio page (with holdings) or a stock page during market hours.
2. **Expected:** when prices refresh (every 5 s), Current value, Unrealised/Today's/Overall
   P&L, holding values and P&L, watchlist prices, the stock price and its change, and the trade
   panel's price/estimate glide to the new value instead of jumping. Figures that don't change
   with prices (invested, average price, realised P&L) don't animate.
3. Opening a page shows the real values straight away (no count-up from 0).
4. Speed: `COUNT_UP_SECONDS` at the top of `src/components/CountUp.jsx` (0.35 s) sets the
   animation length everywhere.

### Flow 13d: Phone layout
1. Open the app on a phone (or DevTools → device mode, < 640 px wide).
2. **Top bar:** logo on the left, theme button and Sign out on the right, all on one line;
   the search bar is on the line below. The bar stays pinned at the top while scrolling.
3. **Floating bottom bar:** a rounded bar with **Portfolio** and **Orders** floats above the
   bottom edge. The blue highlight **slides** to the tapped tab. On stock pages it fades out.
   It's hidden on wider screens, where the links are in the top bar.
4. **Installed app (PWA):** the area behind the status bar and the gesture bar matches the app
   (white/light grey, or black in dark mode) and changes with the theme. If you installed the
   app before this change and still see blue, uninstall and reinstall it: phones keep the old
   colours from the first install.
5. **Footer:** app name, disclaimers, and GitHub, LinkedIn and Portfolio links (open in a new
   tab). On phones it sits above the floating bar, never under it.

### Flow 14: Hidden tab and network problems
- **Tab hidden** (another tab or minimised): price updates pause to save API calls. They
  resume as soon as you come back.
- **Connection lost:** the last prices stay on screen and updates retry every 5 seconds. Saved
  data is never affected.
- **Yahoo unavailable:** search shows no results, and charts show "No chart data". Already
  loaded prices stay on screen.

### Flow 15: Install as an app (PWA)
The installable app (service worker) is only active in a **production build**, so it doesn't
cache files while you develop:
```powershell
npm run build
npm start
```
1. Open http://localhost:3000 in Chrome or Edge. **Expected:** an **Install** icon appears in
   the address bar (or use ⋮ → *Install Backfolio*).
2. Install it. **Expected:** Backfolio opens in its own window with the blue chart icon.
3. **Phone** (after deploying to an HTTPS address): Chrome → ⋮ → *Add to Home screen*, or
   Safari → Share → *Add to Home Screen*.
4. **Offline test:** DevTools → Network → *Offline*, then reload. **Expected:** pages you
   already visited still open (prices won't update). New pages show the **"You're offline"**
   screen with a *Try again* button.
5. Prices, trades and login are never cached; they always need the internet.

### Quick test checklist
- [ ] Opening the app while signed out → Sign in page
- [ ] Wrong password refused; `deep` / `deep` works
- [ ] Delete an order → P&L recalculated; deleting a buy needed by a later sell is refused
- [ ] Hold/sell both a ₹ and a $ stock → each summary card shows one line per currency
- [ ] Edit an order's time and quantity → price and P&L update; moving a sell before its buy is refused
- [ ] First visit shows an empty portfolio
- [ ] Search for `infosys` → open `INFY.NS`
- [ ] Switch the chart through all ranges
- [ ] Buy 5 → position updates
- [ ] Buy 5 more → average price updates
- [ ] Sell 3 → realised P&L appears
- [ ] Try to sell 100 → refused
- [ ] Add to watchlist → shows on the Portfolio page
- [ ] Orders page shows all orders with timestamps → Export CSV
- [ ] Refresh the page → everything is still there
- [ ] Sign in from another browser → same portfolio
- [ ] Orders visible in the MongoDB `orders` collection
- [ ] Production build → install as an app → offline screen works
- [ ] Guest: welcome pop-up on Portfolio and Orders, once per page; shows again after refresh
- [ ] Signed out → no Sign in button anywhere; can still trade, data survives a refresh
- [ ] `/login` typed directly → sign in works
- [ ] Sign in → account data shown; Sign out → guest data back
- [ ] Reset → orders gone, watchlist kept; Reset everything → watchlist emptied too
- [ ] Buy right after a reset → Today's P&L starts near ₹0

---

## 4. How it works

### Market data: Yahoo Finance
- **Source:** [`yahoo-finance2`](https://github.com/gadicc/yahoo-finance2). It's free, needs no
  API key, and covers India and the US.
- **Server only:** Yahoo is called only from the app's own API routes, which avoids browser
  CORS problems and keeps all Yahoo calls in one place.
- **Caching:** short server-side caches protect the free rate limits.

| Route | Purpose | Cache |
|---|---|---|
| `GET /api/quote?symbols=A,B` | Live quotes for up to 50 symbols in one request | 3 s |
| `GET /api/search?q=text` | Symbol search (shares and ETFs) | 60 s |
| `GET /api/chart?symbol=X&range=1M` | Price history (1D, 1W, 1M, 6M, 1Y, 5Y) | 30 s (1D) / 5 min |

### App APIs (account data: require sign-in)
| Route | Purpose |
|---|---|
| `POST /api/auth/login` | `{ userId, password }` → starts the session (public) |
| `GET /api/price-at?symbol=X&time=ISO` | Market price at a past moment (public; used to re-price guest order edits) |
| `POST /api/auth/logout` | Ends the session |
| `GET /api/auth/me` | `{ userId }` of the signed-in user (null if signed out) |
| `GET /api/portfolio` | Watchlist and all orders |
| `POST /api/portfolio/reset` | Deletes the active portfolio's orders; with `{ all: true }` deletes all portfolios, orders and the watchlist (back to one empty Portfolio 1) |
| `POST /api/portfolios` | `{ name }` → creates a portfolio and makes it active |
| `PATCH /api/portfolios` | `{ id, active: true }` switches to it; `{ id, name }` renames it |
| `DELETE /api/portfolios` | `{ id }` → deletes it and its orders (not the last one) |
| `GET /api/orders` | Your orders, newest first |
| `POST /api/orders` | `{ symbol, side, qty }` → places a trade at the live price |
| `DELETE /api/orders/:id` | Deletes the order (refused if a later sell depends on it) |
| `PATCH /api/orders/:id` | `{ timestamp, qty }` → edits the order and re-prices it at the historical market price |
| `POST /api/watchlist` | `{ symbol }` → adds or removes it |

### Sign-in (iron-session)
- **Credentials:** User ID and password are both `deep` (in `src/lib/session.js`, `USERS`).
  Only a simple match check, as requested.
- **Session:** the session (`{ userId, isLoggedIn }`) is kept in the `stocksim-session` cookie.
  iron-session always seals this cookie with `SESSION_SECRET`; it can't be turned off. Nothing
  else in the app is encrypted.
- **Guest vs signed in:** every page is open to everyone. `src/lib/store.js` asks
  `/api/portfolio`; if the answer is "not signed in" it switches to guest mode and reads and
  writes localStorage instead of calling the account APIs. Each account API checks the session
  itself, so guests can't reach account data.

### PWA
- **Manifest:** `src/app/manifest.js` → `/manifest.webmanifest` (name, colours, icons).
- **Service worker:** `public/sw.js`, registered by `RegisterSW.jsx` in production only.
  - JS, CSS and icons: served from the cache first.
  - Pages: fetched from the network first, falling back to a cached copy, then to
    `public/offline.html`.
  - `/api/*`: never cached.
- **Icons:** rising white candlesticks on black. `src/app/favicon.ico` (16/32/48, used by browser tabs and the Vercel dashboard), `src/app/icon.svg` (sharp at any size), `src/app/apple-icon.png` (180), and PWA icons in `public/icons/` (192, 512, maskable 512). Source design: `public/icons/icon.svg`.

- **Live updates:** the app asks for new prices every 5 seconds, in one request for every
  symbol on screen. Webhooks aren't used, because free price sources don't send updates to
  browser apps.
- **Delays:** Yahoo prices can be delayed by a few minutes on some exchanges.

### Saving data: MongoDB (database `DB_NAME`)
Everything is stored as plain documents. Nothing is encrypted.

| Collection | Document |
|---|---|
| `users` | `{ userId, watchlist[], portfolios: [{ id, name }], activePortfolio, createdAt }`, created on first sign-in |
| `orders` | `{ userId, portfolioId, symbol, name, currency, side, qty, price, value, timestamp }`, plus `edited, priceTime` after an edit |

- **Price is set on the server:** when you trade, the server fetches the live price itself and
  checks your shares in the database (for sells). The browser only sends symbol, side and quantity.
- **Holdings are calculated from the order list** with the average-cost method, so they can
  never disagree with your order history.
- **Realised P&L** = (sell price − average cost) × quantity sold, kept **per currency**.
- **Currencies are never added together:** every summary card (invested, current value,
  unrealised, today's, realised and overall P&L) shows one line per currency, e.g. ₹ and $.

### Project structure
```
src/
  app/
    layout.jsx              top bar, page frame, footer
    page.jsx                 Portfolio dashboard (/)
    stock/[symbol]/page.jsx  Stock page
    orders/page.jsx          Order history
    portfolio/page.jsx       Portfolio dashboard
    sitemap.js, robots.js    /sitemap.xml, /robots.txt
    login/page.jsx           Sign in
    manifest.js             PWA manifest
    api/quote|search|chart  server routes that call Yahoo Finance
    api/auth/*              login, logout, me
    api/portfolio, api/orders, api/watchlist   account data in MongoDB
  components/
    Navbar.jsx, SearchBar.jsx          navigation + debounced search
    StockView.jsx                      stock page layout
    PriceChart.jsx                     chart (lightweight-charts)
    StockDetails.jsx                   key statistics + 52-week bar
    TradePanel.jsx                     Buy / Sell
    Dashboard.jsx                      portfolio summary, holdings, watchlist
    OrderHistory.jsx                   orders table, filters, CSV export, edit and delete orders
    MarketBadge.jsx                    market open/closed badge
    LoginForm.jsx, UserMenu.jsx        sign in form; Sign out button (hidden for guests)
    RegisterSW.jsx                     registers the service worker
    GuestWelcome.jsx                   guest welcome pop-up (Portfolio, Orders)
    PortfolioSwitcher.jsx              portfolio dropdown + New / Rename / Delete
    ThemeToggle.jsx                    light / dark button
    BottomNav.jsx                      floating bottom bar (phones)
    Footer.jsx                         footer with disclaimers and author links
    CountUp.jsx                        animated live numbers (adapted from React Bits Count Up)
  lib/
    yahoo.js                Yahoo client, cache, quote formatting (server)
    site.js                 SEO: site URL, per-page titles/descriptions/keywords
    store.js                browser portfolio state: APIs when signed in, localStorage for guests
    history.js              checks an edited order list still makes sense (shared)
    db.js                   MongoDB connection
    session.js              iron-session settings, credentials
    portfolio.js            account and order queries (server)
    hooks.js                useQuotes (polling), useDebounce
    format.js               ₹/$ formatting, Indian number grouping, dates
```

### Tech stack
Next.js 16 (App Router), React 19, Tailwind CSS 4, MongoDB (official driver), iron-session 8,
lightweight-charts 5, yahoo-finance2, motion (for Count Up).

### Portfolios, theme and animations
- **Portfolios:** every order has a `portfolioId`. The browser store (`src/lib/store.js`) always
  exposes only the active portfolio's orders, so all pages are scoped to it automatically.
  Guest data in localStorage (`stocksim-guest`) is
  `{ portfolios, active, orders (all, tagged), watchlist }`. Old `{ orders, watchlist }` data
  is upgraded on read. Signed-in accounts are upgraded by `getAccount` in
  `src/lib/portfolio.js` (it adds Portfolio 1 and tags old orders).
- **Theme:** `src/lib/theme.js` + `theme-script.js`. A `dark` class on `<html>`, saved in
  localStorage (`stocksim-theme`). `globals.css` remaps the Tailwind colours the app uses under
  `.dark` (grey scale flipped, dark tints), so components need no `dark:` classes. The chart
  gets its colours from `useTheme()`.
- **Count Up:** `src/components/CountUp.jsx`, based on React Bits Count Up, but with a
  fixed-length motion `animate()` tween instead of a spring (`COUNT_UP_SECONDS`). It
  takes a `format` function so ₹/$, Indian grouping, signs and % keep working, and it
  starts at the current value.

### SEO and Google Search Console
- **Per-page metadata:** uses Next's built-in Metadata API, not react-helmet. Every tag is in
  the server-rendered HTML, so Google sees it without running JavaScript. The texts are in
  `src/lib/site.js` (`PAGES`). Each of `/`, `/portfolio` and `/orders` has its own title,
  description, keywords, Open Graph/Twitter tags and canonical URL.
- **Google verification:** the `google-site-verification` meta tag is set in
  `src/app/layout.jsx` (`metadata.verification.google`), so it's on every page.
- **Site URL:** set `NEXT_PUBLIC_SITE_URL` (e.g. `https://your-domain.com`) for a custom
  domain. On Vercel it otherwise uses the production `*.vercel.app` domain automatically. It's
  used for canonical URLs, Open Graph, the sitemap and robots.txt.
- **`/sitemap.xml`** (`src/app/sitemap.js`): `/`, `/portfolio`, `/orders`.
- **`/robots.txt`** (`src/app/robots.js`): allows everything except `/login` and `/api/`, and
  points to the sitemap.
- **`/login`:** `<meta name="robots" content="noindex, nofollow">`.
- **Home page:** JSON-LD `WebApplication` structured data (FinanceApplication, free, feature
  list) and an `<h1>` "Stock Portfolio Simulator & Paper Trading App" (visually hidden, so the
  UI is unchanged).
- **After deploying:** in Search Console, verify with the meta tag (HTML tag method), then
  Sitemaps → submit `sitemap.xml`. Check structured data with Google's Rich Results Test.

### Deploying (e.g. Vercel + MongoDB Atlas)
1. Push the project to GitHub and import it in Vercel.
2. Add `MONGODB_URI`, `DB_NAME` and `SESSION_SECRET` in Vercel → Settings → Environment Variables.
3. In Atlas → Network Access, allow connections from Vercel (`0.0.0.0/0` is the simple option).
4. Open the deployed HTTPS address. Sign-in and app installation work from any device.

---

## 5. Limitations
- **Market orders only:** there are no limit or stop orders, brokerage fees or taxes, and
  every order fills fully at the current price.
- **Price source:** prices depend on Yahoo Finance's unofficial API, which can occasionally be
  slow, delayed or briefly unavailable.

This is an educational simulator, not investment advice.
