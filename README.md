# Backfolio

Backfolio is a free, browser-based paper-trading stock simulator. It uses live NSE,
BSE and US market data so you can practise buy-and-sell decisions with virtual money,
track portfolio P&L and test historical trade dates without risking real funds.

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
- Trade as a guest with no sign-up; your data stays in your browser.
- Install it as an app on your phone or desktop.
- Switch between light and dark themes.
- Use the responsive desktop and phone layouts.

Backfolio is an educational simulator, not investment advice. It does not involve
real money, brokerage or a broker connection.

## Good to know

- **Your data:** as a guest, your portfolio is saved in your browser and is still there
  after a refresh. Clearing your browser data removes it.
- **Prices:** market data comes from Yahoo Finance and may be delayed or occasionally
  unavailable.
- **Currencies:** rupee and dollar amounts are always shown separately.

### Supported stock symbols

| Market | Format | Example |
|---|---|---|
| NSE | `SYMBOL.NS` | `RELIANCE.NS`, `TCS.NS` |
| BSE | `SYMBOL.BO` | `500325.BO` |
| US | `SYMBOL` | `AAPL`, `MSFT` |

The search bar usually finds the correct symbol, so you do not need to type it manually.

## Run it locally

You need [Node.js](https://nodejs.org/) **20.9.0 or later**.

```bash
git clone https://github.com/Deep0902/Backfolio.git
cd Backfolio
npm ci
npm run dev
```

Open http://localhost:3000. No configuration is needed; the app runs in guest mode.

### Optional: save portfolios in MongoDB

To use account sign-in, create a `.env` file in the project root and restart the app:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/
DB_NAME=stock-simulator
SESSION_SECRET=<random-secret-at-least-32-characters>
```

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Built with

Next.js 16, React 19, Tailwind CSS 4, MongoDB, iron-session, Lightweight Charts,
yahoo-finance2 and Motion.
