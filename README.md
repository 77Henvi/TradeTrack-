# TrackTrade

A trading journal that runs in the browser. It uses plain HTML, CSS and JavaScript, with Supabase for login and storage. The interface is Thai by default and switches to English.

<!-- ![TrackTrade dashboard](./docs/dashboard.png) -->

## Features

### Dashboard

- Four stat cards: total P&L, win rate, profit factor and best trade.
- Equity curve drawn on a canvas, with ranges for all time, this month, this week and the last 30 days.
- Calendar heatmap of daily P&L, one month at a time.
- Win and loss breakdown with gross profit and gross loss.
- Symbol performance, current streak and best streak.

### Trade log

- Add, edit and delete trades in a modal form.
- P&L preview while you type the entry and exit prices.
- Percent return and running balance on every row.
- Filter by direction or result, search by symbol, tag or note, and sort by any column.
- 50 rows per page. On phones each trade shows as a card.
- Import and export CSV. Exported files keep stop loss, take profit and multiplier, so they import back without loss. Copy the table for Notion.
- When an imported file has no `multiplier` column, XAUUSD, EURUSD, GBPUSD and NQ1! use their standard contract size and `size` is read as lots. Other symbols use 1, and the import dialog names them.

### Portfolios

- Create several portfolios. Each has its own name, starting balance and trades.
- Switch portfolios from the tabs in the Trading accounts card.

### Ticker

- Market sessions in Thailand time (GMT+7), adjusted for daylight saving time in London and New York. A session is green while it is open.
- Upcoming high and medium impact news from Finnhub.
- Scroll speed and highlight color are adjustable.

| Session | Market time | Thailand, summer | Thailand, winter |
|---------|-------------|------------------|------------------|
| London | 08:00 to 11:00 | 14:00 to 17:00 | 15:00 to 18:00 |
| NY AM | 09:30 to 12:00 | 20:30 to 23:00 | 21:30 to 00:00 |
| NY Lunch Hour | 12:00 to 14:00 | 23:00 to 01:00 | 00:00 to 02:00 |
| NY PM | 14:00 to 17:00 | 01:00 to 04:00 | 02:00 to 05:00 |
| Asia | 08:00 to 12:00 (Thailand time) | 08:00 to 12:00 | 08:00 to 12:00 |

Edit the sessions in `MARKET_SESSIONS` in `js/ticker.js`. Times there are in each market's own time zone.

### 3D intro

- Plays after the first login. Replay it with `?intro=1`.
- 9 linked, scroll-driven WebGL scenes that follow one trade from the journal to the dashboard, with a skip button and an `Esc` shortcut. On wide screens, the marks on the right jump to a scene.
- Win rate, profit factor, drawdown, the equity curve and the account cards come from your own trades. Sample numbers, labelled as samples, show until you have some.
- The last scene lays out your real dashboard cards, then fades into the dashboard.
- Skipped when the browser asks for reduced motion or data saving. If a library or the model cannot load, the dashboard opens without the intro.
- Render quality drops by itself on slow devices. `?q=0` (best) to `?q=3` fixes it. `?debug=1` exposes `window.__TT`.
- The models are in `assets/intro.glb`. To change them, edit `assets/src/build_models.py` and run it with Blender 5.3, then raise the `?v=` in `MODEL_URL` in `js/scrolly3d.js`:

```
blender --background --factory-startup --python assets/src/build_models.py -- assets/intro.glb
```

### Interface

- Dark and light themes, remembered between visits.
- Thai and English, remembered between visits.
- Shortcuts: `Ctrl+N` for a new trade, `Ctrl+K` for search, `Esc` to close a dialog.
- Below 768px wide, the left rail becomes a bottom tab bar with a + button for new trades, and dialogs open as bottom sheets.

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS and JavaScript (ES6+), no framework or bundler |
| Database and auth | [Supabase](https://supabase.com) (PostgreSQL, email and password login) |
| Charts | Canvas API |
| Intro | three.js r128 (WebGL), Lenis, models made in Blender |
| News | Finnhub economic calendar |
| Hosting | GitHub Pages |

## Setup

1. Create a Supabase project with `portfolios` and `trades` tables. The columns are in `js/db.js`.
2. Turn on row level security for both tables, so each user reads only the rows with their own `user_id`.
3. Put your Supabase URL and public key in `js/config.js`.
4. Put your Finnhub key in `js/config.js`. Every visitor can read it, so use a key you can rotate.
5. In Supabase, open Authentication, URL Configuration and add the address of the site to Redirect URLs. The reset-password email sends people back there to set a new password.
6. Serve the folder with any static server, for example `python3 -m http.server`.

## Tests

The tests need Node.js 20 or newer and nothing else. They run the real scripts with a fake Supabase client, so they never touch your data.

```
node --test
```

## Project structure

```
index.html          App shell and modal markup
style.css           All styles, including the dark and light themes
js/config.js        Supabase setup, global state and P&L helpers
js/db.js            Create, read, update and delete for portfolios and trades
js/auth.js          Login, registration, password reset, logout and email cooldown
js/portfolio.js     Portfolio tabs, settings and the welcome dialog
js/ticker.js        Market sessions and news ticker
js/modal.js         Trade form, CSV import and export, Notion copy
js/ui.js            Rendering for the equity curve, stats, table, heatmap and mobile tab bar
js/i18n.js          Thai and English strings
js/scrolly3d.js     3D intro
assets/             3D models for the intro and the Blender script that builds them
tests/              Automated tests
docs/               Screenshots
```

## Screenshots

| Dashboard | Trade log | Add trade |
|-----------|-----------|-----------|
| ![Dashboard](docs/dashboard.png) | ![Trade log](docs/tradelog.png) | ![Add trade](docs/modal.png) |

## Roadmap

- [ ] Day view when you click a date in the heatmap
- [ ] Equity curve for each symbol
- [ ] Tag management
- [ ] Live forex prices over WebSocket

## Author

Rapeepat Nitakorn (Fifa), student at KMITL. [GitHub](https://github.com/77Henvi)
