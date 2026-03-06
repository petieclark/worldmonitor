# WorldMonitor (Self-Hosted Fork)

![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=fff)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=fff)
![Node.js](https://img.shields.io/badge/Node.js-20-5FA04E?logo=node.js&logoColor=fff)
![License](https://img.shields.io/badge/License-AGPL--3.0-blue)

This repository is a self-hosted fork of the upstream **[koala73/worldmonitor](https://github.com/koala73/worldmonitor)** project and the public deployment at **[worldmonitor.app](https://worldmonitor.app)**.

It does not pretend to be the original project. The point of this fork is self-hosting: a Dockerized runtime that builds the Vite frontend and serves the existing Vercel-style `api/*.js` handlers from a lightweight Node wrapper.

## Upstream Credit

- Upstream repo: <https://github.com/koala73/worldmonitor>
- Upstream site: <https://worldmonitor.app>

## What It Does

WorldMonitor is a real-time global intelligence dashboard for:

- world news and geopolitics
- military and maritime tracking
- macro / market monitoring
- infrastructure and outage visibility
- natural events and crisis signals
- optional AI-assisted summarization and analysis

## Production Architecture

After reading the project structure, the production shape is clearly:

- a static Vite frontend build (`dist/`)
- standalone Vercel-style handlers in `api/*.js`
- no single upstream custom server for production hosting

So this fork uses **Option A** for Dockerization:

- build the frontend with Vite
- run a small Express server
- mount the existing `api/*.js` handlers under `/api/*`
- serve the frontend and API from one Node container on port `19200`

## Docker Quickstart

1. Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in the API keys you care about.
3. Build and start:
   ```bash
   docker compose up --build
   ```
4. Open <http://localhost:19200>

## Local Development

```bash
npm install
npm run dev
```

To test the production-style server locally:

```bash
npm run build
node server/index.js
```

## Environment Variables

All upstream integrations are optional. If a key is missing, the related feature is simply unavailable.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API (primary — 14,400 req/day on free tier) Get yours at: https://console.groq.com/ |
| `OPENROUTER_API_KEY` | OpenRouter API (fallback — 50 req/day on free tier) Get yours at: https://openrouter.ai/ |
| `UPSTASH_REDIS_REST_URL` | Used to deduplicate AI calls and cache risk scores across visitors. Create a free Redis database at: https://upstash.com/ |
| `UPSTASH_REDIS_REST_TOKEN` | Optional integration or runtime configuration. |
| `FINNHUB_API_KEY` | Finnhub (primary stock quotes — free tier available) Register at: https://finnhub.io/ |
| `EIA_API_KEY` | U.S. Energy Information Administration (oil prices, production, inventory) Register at: https://www.eia.gov/opendata/ |
| `FRED_API_KEY` | FRED (Federal Reserve Economic Data) Register at: https://fred.stlouisfed.org/docs/api/api_key.html |
| `WINGBITS_API_KEY` | Wingbits aircraft enrichment (owner, operator, type) Contact: https://wingbits.com/ |
| `ACLED_ACCESS_TOKEN` | ACLED (Armed Conflict Location & Event Data — free for researchers) Register at: https://acleddata.com/ |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Radar API (requires free Cloudflare account with Radar access) |
| `NASA_FIRMS_API_KEY` | NASA FIRMS (Fire Information for Resource Management System) Register at: https://firms.modaps.eosdis.nasa.gov/ |
| `AISSTREAM_API_KEY` | AISStream API key for live vessel positions Get yours at: https://aisstream.io/ |
| `OPENSKY_CLIENT_ID` | OpenSky Network OAuth2 credentials (higher rate limits for cloud IPs) Register at: https://opensky-network.org/ |
| `OPENSKY_CLIENT_SECRET` | Optional integration or runtime configuration. |
| `WS_RELAY_URL` | Server-side URL (https://) — used by Vercel edge functions to reach the relay |
| `VITE_WS_RELAY_URL` | Optional client-side URL (wss://) — local/dev fallback only |
| `RELAY_SHARED_SECRET` | Shared secret between Vercel and Railway relay. Must be set to the SAME value on both platforms in production. |
| `RELAY_AUTH_HEADER` | Header name used to send the relay secret (must match on both platforms) |
| `ALLOW_UNAUTHENTICATED_RELAY` | Emergency production override to allow unauthenticated relay traffic. Leave unset/false in production. |
| `RELAY_METRICS_WINDOW_SECONDS` | Rolling window size (seconds) used by relay /metrics endpoint. |
| `VITE_VARIANT` | Site variant: "full" (worldmonitor.app) or "tech" (tech.worldmonitor.app) |
| `VITE_SENTRY_DSN` | Client-side Sentry DSN (optional). Leave empty to disable error reporting. |
| `VITE_POSTHOG_KEY` | PostHog product analytics (optional). Leave empty to disable analytics. |
| `VITE_POSTHOG_HOST` | Optional integration or runtime configuration. |
| `VITE_MAP_INTERACTION_MODE` | Map interaction mode: - "flat" keeps pitch/rotation disabled (2D interaction) - "3d" enables pitch/rotation interactions (default) |
| `WORLDMONITOR_VALID_KEYS` | Comma-separated list of valid API keys for desktop cloud fallback. Generate with: openssl rand -hex 24 \| sed 's/^/wm_/' |
| `CONVEX_URL` | Convex deployment URL for email registration storage. Set up at: https://dashboard.convex.dev/ |


## Notable Runtime Dependencies

Common integrations you will likely care about:

- `GROQ_API_KEY`, `OPENROUTER_API_KEY` — AI summarization backends
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — shared caching / dedupe
- `FINNHUB_API_KEY`, `FRED_API_KEY`, `EIA_API_KEY` — finance and macro data
- `AISSTREAM_API_KEY`, `OPENSKY_CLIENT_ID`, `OPENSKY_CLIENT_SECRET` — vessel / aircraft tracking
- `WS_RELAY_URL`, `RELAY_SHARED_SECRET`, `RELAY_AUTH_HEADER` — relay-backed endpoints
- `WORLDMONITOR_VALID_KEYS` — optional desktop cloud-fallback gating
- `CONVEX_URL` — registration storage backend

## API Surface Preserved In Docker

The Node wrapper preserves the existing API layout, including routes such as:

- `GET /api/version`
- `GET /api/download`
- `GET /api/opensky`
- `GET /api/ais-snapshot`
- `GET /api/rss-proxy`
- `POST /api/register-interest`
- `GET /api/story`
- `GET /api/og-story`

## License

This fork remains under the upstream project license: **AGPL-3.0-only**.
