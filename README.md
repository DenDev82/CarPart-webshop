# AMS Autodijelovi

Web shop for auto parts in Bosnia: browse by vehicle (make → model → engine → parts),
search by part number or OEM number, send inquiries by WhatsApp/Viber.
MERN: MongoDB, Express, React (Vite), Node 22+.

## Setup

1. `server/.env`: copy `server/.env.example` and fill it in.
2. `client/.env`: copy `client/.env.example` and set the WhatsApp/Viber number.
3. Install: `cd server && npm install`, then `cd ../client && npm install`.

## Run (development)

- Server: `cd server && npm run dev` (http://localhost:4000)
- Website: `cd client && npm run dev` (http://localhost:5173)

## Run (production, one service)

```
cd client && npm run build
cd ../server && npm start
```
The server then also serves the website from `client/dist`.
Set `CORS_ORIGIN` and `TRUST_PROXY=1` in `server/.env` when hosted on Render/Railway.

## Server commands (in `server/`)

| Command | What it does |
|---|---|
| `npm run import -- ../data/roster.csv` | load the shop's own parts (prices, stock) from CSV |
| `npm run import-tires -- templates/tires-template.csv` | load tires from a supplier price list (CSV with `,` or `;`); columns in `server/templates/tires-template.csv`, also reads Bosnian headers (sifra, proizvodjac, dimenzija, sezona, cijena, stanje) |
| `npm run preload` | cache popular makes → models → engines (see `preloadList.js`) |
| `npm run preload -- --plan` | show what is left to preload, without API calls |
| `npm run probe -- "/path"` | try one API endpoint and print its structure |
| `npm run usage` | where today's API calls went |
| `npm run cached` | vehicles whose parts are already cached (free to open on the site) |
| `npm run cached -- 12345` | how vehicle 12345's parts are sorted into the category cards |
| `npm test` | server tests (no database or API key needed) |

## How API costs are kept low

- Every API answer is cached in MongoDB for `CACHE_DAYS` (default 180).
- Ids that never appeared in a cached list are refused before any API call.
- Each visitor can cause at most `LIVE_CALLS_PER_IP_HOUR` real calls per hour.
- The whole server never makes more than `RAPIDAPI_DAILY_LIMIT` calls per day.
- If the API is down or the limit is reached, an older cached copy is shown.
- The same request arriving twice at once is sent to the API only once.
