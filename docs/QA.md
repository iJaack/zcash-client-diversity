# Verification

On 30 December 2026 the local CSV export build passed **97 tests**, the production build and unused-local/parameter checks. See [CSV reproducibility](#csv-reproducibility--30-december-2026) for the latest results. The earlier checks below began on 29 October 2026.

## Result

Production build and TypeScript check pass. All **29 named tests** pass with `npm test`. Production dependencies: `npm audit --omit=dev` reports zero vulnerabilities. Source content was reviewed for secrets and private context before publication.

Playwright with installed Chromium was used because no Browser/IAB control tool was available in this session. The browser loaded real API data through the backend at both the Vite development entry point and built production server. No framework overlay, blank screen, or JavaScript page error appeared.

## Browser checks

- Desktop 1440×1100 and mobile 390×844.
- Current source status, observation time, counts and shares rendered from live ZecBlock responses.
- Distribution/Versions switch and Zakura filter changed the table.
- Filtered current CSV contained only the selected grouping/client, with source and observation metadata.
- Seven-day and thirty-day requests changed historical coverage; full-history CSV exported every observation rather than sampled plot points.
- Refresh failure retained the last good current observation and showed the failure.
- First-load source outage showed unavailable values and disabled current export.
- Advancing the browser clock sixteen minutes changed the status to delayed without a network request.
- Explicit methodology invalidation removed previously displayed comparable history while retaining a warned current observation.
- Mobile document width equals viewport width; only the wide chart scrolls horizontally. Methodology anchor works.

## Visual fidelity ledger

Reference: `design/dashboard-concept.png`; implementation inspected using `view_image` on desktop/mobile screenshots alongside the reference. Desktop viewport approximately matches the generated concept's native dimensions (1435×1096 concept, 1440×1100 browser).

| Comparison | Reference and implementation | Result |
| --- | --- | --- |
| Hierarchy | Header, large title, provenance, full-width share bar, then history/table | Preserved |
| Canvas/palette | Continuous #fafaf7 canvas, dark text, forest Zebra, mustard Zakura, neutral rules | Preserved |
| Typography | Strong title, restrained section headings, deliberate smaller controls and tabular values | Preserved; system sans fallback |
| Geometry | 60px desktop gutters, 80px header, compact controls, broad share bar, two open columns | Preserved |
| Branding/icons | Square yellow Z mark, restrained outline action icons, no decorative imagery | Square mark corrected during QA |
| Mobile | 20px gutters, wrapped controls, stacked analytics, readable chart labels with native scroll | Verified, no page overflow |
| Data and copy | Concept's dashes/pending chart replaced by verified measurements and history | Intentional data-driven change |

Above-the-fold copy review: brand, title, navigation and action labels preserved. The description and denominator labels intentionally say *observed IPs* instead of claiming a complete reachable-network census. Connected/error/delayed source copy replaces the pending concept. Seeder and novel client categories follow actual source data. Methodology expands below the main dashboard to explain v3 history, shared lineage and measurement limits. No simulated measurements or invented security scores.

The implemented visual system was faithfully verified against the reference with those documented functional/data extensions. No unresolved material visual mismatch remains. The full-history export is available inside the observations disclosure.

## Limits

This is a local application and repository delivery, not a deployed website. ZecBlock is one observation source. Client labels are self-reported and are not proof of independent codebases, operators, honest validation, or mining share. Public upstream access and rate policy can change; errors and last-good states remain explicit.

## ZecLens publishing update

The public product name is now **ZecLens**; “Zcash client diversity” remains the page title and analytical purpose. Added a Vercel Web handler that reuses the tested service, keeps query destinations fixed, and only shares successful public aggregates through a bounded CDN cache. All **32 named tests** and the production build pass, including three hosted-handler boundary/cache checks. Runtime caches are best effort per function instance and do not persist across cold starts. Public deployment verification is recorded after release.

The first Vercel runtime check caught `.ts` import paths surviving compilation into JavaScript. A new compiled-entrypoint regression reproduces the missing-module failure without TypeScript source files, then verifies the emitted route loads and enforces query validation. Enabling TypeScript’s relative import-extension rewrite resolves the reproduced failure. All **33 tests** and the production build pass.


## Custom domain verification

Connected **zeclens.dev** and its www redirect after GoDaddy DNS changes. Vercel reports both names correctly configured with no DNS conflicts. HTTPS certificate covers both names and has automatic renewal enabled. Anonymous HTTPS checks returned 200 for the apex and the live API, and www returned 308 to https://zeclens.dev/. Browser checks on the custom domain verified live data, both history ranges, client/version filtering, CSV download and mobile layout without page errors. The managed browser proxy CA is not trusted directly by Chromium, so production browser resource reads used Node’s TLS-verified fetch through the inherited proxy; TLS verification was kept enabled.

## Cypherpunk refinement and block timing

All **75 tests** and the production build pass. Added complete cursor traversal, canonical anchor revalidation, signed/missing interval handling, fixed-source/query boundaries, capture deadlines, rate-limit backoff, stale states and UTC-midnight cache checks. The compiled-entrypoint check covers both API routes.

Playwright/Chromium checked desktop 1440×1200 and mobile 390×844 / 320×760. The new interval values match the live aggregated API response; zero matching zcashd tags show unavailable timing rather than zero seconds. Median/p90 disclosure, existing version/client filtering, refresh failure and recovery, and first-load timing unavailability all passed without page errors. No horizontal document overflow appeared; the timing table fits the mobile viewport. Header, focus and body contrast were checked; the light canvas and body typography remain readable.

The visible sample average and partial-coverage language describe indexed header observations. Software tags are self-reported and timing is not a controlled client-processing benchmark. No fastest-client claim is made.

## Dark cypherpunk theme

The stronger theme uses near-black surfaces, mint accents, sharp controls and a static title grid. The chart now shares the CSS surface/rule tokens, and client colors are brighter for dark backgrounds. Native controls declare a dark color scheme. Timing values and all data semantics are unchanged.

The production build and all **75 tests** pass. Playwright/Chromium verified desktop 1440×1200 and mobile 390×844 / 320×844 using live API data. Page identity, meaningful content, no framework overlay, no console/page errors, matching dark chart surface, timing disclosure, version/client filtering, CSV export, history range controls and visible keyboard focus all passed. Both the document and timing table fit the narrowest viewport without horizontal overflow. An independent review checked first-load source failures, readable amber warnings, empty states and disabled export at 320px.

Body/canvas contrast is 16.74:1; secondary text/panel is 8.13:1; control borders exceed 3:1 on hover. Every generated category hue retains at least 4.78:1 contrast for its share-bar labels. No dependencies or decorative animations were added. Browser control tools are unavailable in this session, so the installed Playwright/Chromium workflow was used. Public HTTPS browser checks use the existing TLS-verified Node fetch bridge through the managed proxy, as documented above.

## Interactive exploration

The build and all **83 tests** pass. New focused checks cover shared-view URL validation/round trips, numeric sorting, nearest original-observation selection, gaps, coordinate mapping, duplicate timestamps and refresh reanchoring.

Live-data Playwright checks passed at 1440×1200 and 390×844 / 320×844: client chips/bar/legend keep focus synchronized with the table; the total denominator and proportional widths stay unchanged; Back/Forward restores focus; sorted CSV order matches visible rows; Average/Median/P90 values match the API while the sample average stays fixed; timeline hover, keyboard slider and Previous/Next/Latest select real source records. Copied links restore range, grouping, client, sort and statistic in a fresh page. Denied clipboard access gives a selectable URL, and delayed copy results cannot confirm a subsequently changed view. Every timing metric fits both mobile widths without table or document overflow. An actual touch tap changed the selected observation, and a native horizontal touch gesture scrolled the chart 174px without interception. No page errors or framework overlays appeared.

Independent browser review also verified duplicate-time traversal across distinct source records, selection preservation after inserting older observations, and shared focus during source unavailability without falsely claiming a client is absent. No remaining actionable review findings. Timeline inspection remains local; interactions add no data requests except range changes or explicit Refresh, and no runtime dependency was added.

## AI Slop Cleaner pass

Applied [AI Slop Cleaner](https://github.com/yeachan-heo/oh-my-claudecode/blob/HEAD/skills/ai-slop-cleaner/SKILL.md) to the frontend with a bounded, behavior-preserving cleanup plan. Shared table/CSV row selection replaces duplicate filtering and sorting; timing rows share one rendering path; focus toggling has one owner. Removed 56 redundant CSS lines by consolidating selectors and mobile media rules. Historical table keys now distinguish repeated timestamp records, eliminating reproduced React duplicate-key warnings.

The build, all **83 tests**, and TypeScript's unused-local/unused-parameter checks pass. Timing row DOM matched exactly before/after for unavailable, zero, negative and missing intervals across all 3 metrics, and live statistics matched the API. CSS comparison covered 25 states and 69 selectors at 1440, 1100, 760, 390 and 320px: every computed property matched, and all 5 before/after screenshot hashes were identical. Duplicate-record browser regression preserved all 6 table rows and traversed all 3 original observations without console errors. Separate read-only review found no remaining actionable issues. No dependencies, source/API behavior or visual redesign were introduced.

The complete live-data interaction suite passed again after cleanup, including table/CSV order, metric values, timeline inspection, shared links, clipboard failures, browser history and mobile touch scrolling, with no page errors.

## Deeper interactive exploration

All **91 tests**, the production build and TypeScript unused-local/parameter checks pass. Eight new focused tests cover zoom boundaries, duplicate timestamps, immutable source records, pin identity across refresh, percentage-point math, missing/cross-census comparisons, and signed/zero/unavailable interval geometry.

Independent fixture browser review passed at 1440px and 390/320px: timing bar keyboard selection/reset, signed/zero/missing values, axis alignment, UTC-day rollover, unavailable states, version drilldown, zoom/reset including a single-record window, duplicate-time baseline comparisons, incompatible census/empty-population refusal, and baseline retention/removal on refresh. Review caught and resolved duplicate singleton SVG keys and chart-axis padding alignment. Timeline controls keep their position when a comparison is pinned; full CSV retains records outside the selected zoom.

Live-source browser checks confirmed chart metrics and selected-tag details match the API, version drilldown restores through Back/Forward, zoom uses source timestamps, and pinned differences match original counts and shares. At 390/320px the document, timing chart, expanded table and comparison panel fit the viewport. Local exploration adds no API requests. Existing CSV ordering, shared links, clipboard failure/race handling, actual-observation inspection, and native touch scrolling also pass without page errors. No dependency or backend/API change was needed.

## Final release: freshness and measurement clarity

The build, all **93 tests**, and unused-local/parameter checks pass. Shared age handling has boundary tests for the 15-minute warning, UTC rollover, long ages, invalid timestamps and clock skew. An existing anchor-deadline test exposed a wall-clock scheduling dependency under concurrent browser load; it now uses a controlled monotonic clock and timers to verify that the anchor receives only the remaining capture budget.

Independent browser regression reproduced the audit's idle-midnight and stalled-history cases, then verified the new warnings. Fresh census data alongside old history gives a history-specific notice. An older timing day identifies the expected complete UTC day. Clock skew, a source read older than 15 minutes, refresh recovery, HTTP503 last-good retention, and first-load unavailability all remain explicit. Returning to a tab updates ages immediately without additional requests. The page discloses manual snapshots and cached responses.

The visible timing title and upfront qualification describe observed intervals rather than client performance. Tag details no longer describe a client as above or below the sample average. Methodology links the dated independent data audit and explains the source's sample limits and separate snapshot clocks.

Live-data suites passed at desktop and 390/320px, retaining chart selection, metric values, zoom, pinned comparisons, version drilldown, CSV order, share links, browser navigation, clipboard failure/race handling and native touch scrolling. Keyboard, warning, unavailable and selected states fit the mobile viewport. No page errors, new dependency, polling or backend/API change.

## CSV reproducibility — 30 December 2026

The local production build passed `npm test`, `npm run build` and `tsc --noEmit --noUnusedParameters --noUnusedLocals` under Node.js 26.15.1. The [offline methodology check](CSV-REPRODUCIBILITY.md) passed 20 synthetic cases in four groups against ZecBlock `cbb1fb89`. Changing one input file caused the revision check to reject it before running the cases.

Playwright ran the built app in headless Chrome 159 with synthetic fixtures and captured dashboard responses. Independent checks of 46 CSV and JSON pairs matched the SHA-256 digest and byte count of each file. Another 22 CSV downloads retained their expected contents when hashing failed or a pending result was superseded. Seven earlier exports kept their original fields and ordering, with the two new duration columns appended to current rows.

The 7-day replay contained 2,015 observations and 10,075 data rows. The 30-day replay contained 8,639 observations and 51,834 data rows. Each row matched its source sample. Focus and zoom preserved the full history file. A delayed period change could not export the previous period under the new label. Current exports followed grouping, filter and sort. The methodology text preserved nonstandard durations and reported missing windows explicitly.

Keyboard activation, pending and failed digests, retry, repeated exports, data refresh, absent data and stale results were exercised. The toolbar stayed in place across export states at 12 viewport widths from 320 to 1,440 px. History table positions stayed fixed at 320, 360, 390, 761 and 1,440 px. These checks cover a local build with replayed data. They do not establish which upstream revision is deployed.
