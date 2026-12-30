# ZecLens — Zcash client diversity

**Live:** [zeclens.dev](https://zeclens.dev)

A source-backed dashboard for the advertised clients observed on Zcash mainnet. It shows current client shares, compatible historical shares, and the source’s top reported versions, with CSV export and explicit data coverage.

**Manual snapshots:** use Refresh to check for updates; caches can return the same source observation. Census, history and interval samples show their own timestamps and ages. Delayed records and an older UTC-day timing sample have separate warnings, including when a tab is left open or resumed later.

Select a client from the distribution or chart legend to focus the history and table. Select a breakdown row to explore its reported versions. Hover or tap the timeline to inspect a recorded sample, or use the keyboard slider and Previous/Next controls. Zoom into the last 24 or 6 recorded hours, then pin an observation to compare changes in client counts and shares. Full-history CSV still includes the entire requested window.

Block-timing bars switch between Average, Median and P90. Select a tag to inspect all three statistics and its sample size; the full table is available on demand. These are observed block intervals, not a controlled comparison of client processing speed.

Table headers sort clients and node counts; current CSV follows the displayed grouping, filter and order. **Share view** copies the client focus, requested range, grouping, sort and timing statistic into a link that also works with browser Back/Forward. Timeline zoom, pinned comparisons and timing-detail selections are temporary and do not change the shared link or trigger network requests.

![Dashboard preview](design/dashboard-preview.png)

## Run locally

Requires **Node.js 24 or newer**.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Vite forwards `/api` to the Node server at `127.0.0.1:3001`.

```sh
npm test
npm run build
npm start
```

The production server serves the built dashboard and its API at `http://127.0.0.1:3001`. Set `HOST` and `PORT` to change the binding. Bind `HOST=0.0.0.0` only when deliberately exposing the service. Node's environment-proxy support preserves configured `HTTP_PROXY` / `HTTPS_PROXY` routing where present.

## Data and methodology

The backend reads ZecBlock’s public mainnet endpoints, without API keys:

- `https://api.zecblock.com/v1/network/nodes/stats`
- `https://api.zecblock.com/v1/network/nodes/history?period=7d` (or `30d`)

Requests go through the same-origin backend because upstream restricts browser origins. Reads happen on page load, period changes, or manual refresh, with a 60-second in-memory cache and bounded timeouts. Concurrent requests for the same resource coalesce. There is no crawler or scheduled polling. A failed request keeps any last successful data visible with an error; an empty server cache produces an unavailable state.

**These are observed active unique IPs, not all nodes, operators, or mining share.** The census combines local peers and chain-qualified crawler responses. Client names are self-reported; Zakura forks Zebra, so advertised client mix is not independent implementation diversity. Seeders and unknown clients remain in the full denominator. The version view contains at most 12 upstream client/version pairs and may not sum to 100%.

Observation time comes from `stats.lastUpdated`, not API response generation time. Census and history observations older than 15 minutes have independent warnings. Timing also warns if its source read is older than 15 minutes or its day is no longer the latest complete UTC day. Timestamps more than two minutes ahead of the device clock prompt a clock check. The displayed ages update locally every 30 seconds and immediately on tab focus/visibility changes; this does not fetch new data.

History uses the source’s v3 route contract and excludes explicit non-v3 points. The source filters v3 in SQL even though its API omits per-point version fields. Missing intervals and incompatible versions are not connected in the plot. Thirty requested days can have fewer available observations. Current and historical counts come from separate snapshots and may differ near the same timestamp.

See the [dated methodology and data audit](docs/METHODOLOGY-AUDIT.md) for independent recalculation results and trust limits, and [API research and provenance](docs/API-SOURCES.md) for source implementation links and excluded sources.

## Save and verify a CSV

Download the current selection with **Export CSV**. For the full 7- or 30-day period, open **View latest … observations as a table** under History and choose **Download full history CSV**. After either download, choose **Save JSON manifest** to keep a SHA-256 digest and source metadata alongside the CSV. Save it before changing the selection or exporting again. See [CSV verification and synthetic methodology cases](docs/CSV-REPRODUCIBILITY.md).

## Project structure

- `src/components/`: distribution table, historical chart, methodology
- `src/lib/`: validated census types/parsers, chart preparation, UI fetch state
- `server/`: fixed-route upstream proxy and static production server
- `tests/`: data integrity, chart gaps, CSV, caching, and server boundaries
- `design/`: visual reference and implementation tokens

Production domain: https://zeclens.dev. The www hostname redirects to the apex; https://zeclens.vercel.app remains available as a hosting fallback. The repository includes a Vercel Web handler in `api/dashboard.ts`, which reuses the local server’s data validation. Successful public API responses have a 60-second Vercel CDN cache with a 120-second stale-while-revalidate window. In-process last-good data and request coalescing are best effort per function instance; a cold start can have no cached data. No analytics, wallet connection, account system, or secret is required.

## Observed block intervals

The highlighted timing view groups observed block-header intervals by the self-reported client tag on each winning block. It uses the previous UTC-day window for every client and lets you switch between average, median and 90th-percentile intervals, with timed/returned sample counts. The network sample average stays visible for context. These observations depend on mining power, difficulty, chance and header timestamps. They are not controlled measurements of client processing or block-template generation speed.

The limitation appears above the chart. Tag details describe each sample without ranking client speed. This dashboard cannot identify the fastest client; that requires a controlled benchmark dataset.

`/api/block-timing` reads every matching indexed block through fixed ZecBlock cursor URLs, rechecks its first-page anchor, and discards incomplete or inconsistent captures. It has a 15-second total deadline, a five-minute per-instance cache and bounded CDN caching that expires by UTC midnight. Coverage can be partial if the upstream index is behind. The route creates no scheduled work. See [timing sources and methodology](docs/PERFORMANCE-SOURCES.md).
