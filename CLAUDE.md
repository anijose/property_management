# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start the backend API server (must run first)
cd server && npm install && node index.js        # runs on http://127.0.0.1:3001

# Start the frontend dev server
cd client && npm install && npm run dev          # runs on http://localhost:5173

# Build the frontend for production
cd client && npm run build
```

## Architecture

Two-process local app: an Express backend (`server/`) and a Vite/React frontend (`client/`). They communicate via a Vite dev-server proxy (`/api` and `/images` → port 3001), so the browser never calls the backend directly — this keeps the Domain API key server-side only.

**Data flow:**
- All financial data is hardcoded in `client/src/data/financials.js` (sourced from the Excel tracker). No database.
- The one live data source is the Domain.com.au price estimate API, proxied through `server/routes/domain.js` with a 24-hour in-memory cache.
- The property image (`Files/7Orvalia/7Orvalia.jpg`) is served as a static file by Express at `/images/7Orvalia/7Orvalia.jpg`.

**Routing (React Router v6):**
| Path | Page |
|------|------|
| `/` | Dashboard — property hero + 4 metric cards |
| `/purchase-cost` | Acquisition cost breakdown table |
| `/net-income` | Tabbed (2022-23 / 2024 / 2025) income & expense detail |
| `/net-cost` | Cumulative cost table across all years |
| `/market-value` | Domain API price estimate + history |

## Domain API Setup (required for Market Value)

1. Register at https://developer.domain.com.au (free tier, scope: `api_properties_read`)
2. Create `server/.env` (gitignored):
   ```
   DOMAIN_API_KEY=your_key_here
   ```
3. Restart the server — the Market Value card will populate automatically.

Without the key the Market Value card shows setup instructions and the rest of the app works normally.

## Adding a New Property

1. Add the property's financial data to `client/src/data/financials.js`
2. Add its image to `Files/<PropertyName>/`
3. Extend routing and dashboard cards — the `MetricCard` and `PropertyHero` components are reusable
