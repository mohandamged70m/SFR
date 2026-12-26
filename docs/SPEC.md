# Site Fix Report: product and technical spec

## 1. Product
Proof of fix for freelancers. A freelancer enters a page URL and gets a shareable web report a non-technical client understands: what to fix, why it matters, and what changed after the fix.

Users: the freelancer (runs scans) and the client (reads a link, no account).

### In scope (first version)
- Up to 3 pages per report
- PageSpeed Insights, mobile, performance category only
- Top 3 improvements per page
- Before/after comparison
- Shareable and revocable report link
- MCP server with 3 tools
- Demo restaurant page with a deliberately oversized hero image

### Out of scope
Accounts, billing, PDF export, crawler, scheduled scans, desktop strategy, AI-written findings.

## 2. Architecture
- Next.js (App Router, TypeScript, strict mode): web UI and API
- Supabase Postgres: storage, accessed only from the server
- PageSpeed Insights API v5: measurements
- MCP server (TypeScript, stdio) in `mcp/`: calls the web app's API, never Google or the database

Endpoint: `GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=...&strategy=mobile&category=performance&key=...`

## 3. Data model
| Table | Columns |
|---|---|
| reports | id, slug (random, at least 128 bits), title, revoked_at, created_at |
| pages | id, report_id, label, created_at. Max 3 per report, label unique per report |
| scans | id, page_id, url, status (queued, running, done, failed), permission_confirmed_at, created_at |
| runs | id, scan_id, idx, status, attempts, claimed_at, error, fetch_time, lighthouse_version, final_url, score, fcp_ms, lcp_ms, tbt_ms, cls, speed_index_ms, raw (jsonb) |

Enable Row Level Security on every table with no public policies. The Supabase secret key stays on the server.

A page is identified by its label, not its URL, so a new preview URL can be compared with an earlier scan.

## 4. Scanning
- A scan has 3 runs by default (allowed: 3 to 5).
- No long requests. `POST /api/scans` creates the scan and its queued runs. `POST /api/scans/:id/step` claims one queued run atomically (SQL function using `for update skip locked`), makes one PageSpeed call, and saves it. The UI and the MCP server call `step` until the scan is done.
- Set the route's maximum duration high enough for one PageSpeed call, and set a request timeout just below it.
- A run stuck in `running` past the timeout can be claimed again. At most 2 attempts per run.
- Run calls one after another. If two runs return the same `lighthouseResult.fetchTime`, the second is a cached copy: discard it and retry later.
- A scan is `done` with at least 3 successful runs, otherwise `failed` with a readable reason.

## 5. Numbers
From `lighthouseResult`:
- score: `categories.performance.score` x 100
- `audits[id].numericValue` for `first-contentful-paint`, `largest-contentful-paint`, `total-blocking-time`, `cumulative-layout-shift`, `speed-index`
- `lighthouseVersion`, `fetchTime`, `finalDisplayedUrl`

Show the median and the min to max range of each metric.

Call these "lab measurements": a simulated mobile device, not real visitors. Do not build on field data from this API (`loadingExperience`). Google has announced plans to remove it from PageSpeed Insights. If field data is added later, use the CrUX API.

## 6. Findings
- Use Lighthouse insight audits. Older audit ids were removed in Lighthouse 13.
- Before writing the parser, call the API once on a real page, save the JSON as `fixtures/psi-sample.json` (with the key removed), and take audit ids and detail shapes from it.
- Keep one rule table in code: audit id, plain-language title, why it matters to a business, how to fix, effort (small, medium, large).
- Start with: image delivery, render blocking, caching, LCP discovery, font display, third parties, document latency, DOM size, legacy JavaScript, layout shift causes, unused JavaScript, unused CSS.
- Rank by estimated savings (`metricSavings`) in the run with the median LCP. Show the top 3 with evidence (file, size, estimated saving).
- Skip audits with no rule. Never invent a finding, and never promise a ranking or revenue result.

## 7. Comparison
Baseline is the first successful scan of a page. "After" is the latest.
- Compare only when strategy and Lighthouse major version match. Otherwise say "not comparable" and why.
- A metric is "improved" or "worse" only if the medians differ and the two ranges do not overlap. Otherwise "no clear change".
- If the URL path differs, show a warning with both URLs.
- Show both dates and both URLs.

## 8. Pages and API
| Route | Access | Purpose |
|---|---|---|
| `/` | owner token | create a report, add pages, start scans |
| `/r/:slug` | public | read the report |
| `POST /api/reports` | owner token | create |
| `POST /api/scans` | owner token | create a scan |
| `POST /api/scans/:id/step` | owner token | process one run |
| `GET /api/reports/:slug` | public | report data without raw JSON |
| `POST /api/reports/:id/revoke` | owner token | disable the link |
| `/demo/restaurant` | public | demo page |

There are no accounts, so one `SCAN_TOKEN` environment variable protects every write. The UI asks for it once and keeps it in an httpOnly cookie.

### Report layout
1. Three-line summary in plain language
2. Per page: top 3 fixes
3. Before and after table (when a second scan exists)
4. "How we measured": runs, dates, Lighthouse version, lab data note

Mobile first. Keep UI strings in one file so Arabic and RTL can be added later.

## 9. MCP tools
| Tool | Input | Output |
|---|---|---|
| `audit_page` | report id, page label, url, permission_confirmed | medians, top 3, report link |
| `compare_runs` | report id, page label | before, after, verdict per metric, link |
| `get_report` | slug | summary and link |

Environment: `APP_URL`, `SCAN_TOKEN`. Log to stderr only, because stdout carries the protocol.

## 10. Safety
- `PSI_API_KEY`, the Supabase secret key and `SCAN_TOKEN` are server-side only and never committed.
- Accept only http and https. Reject localhost, private and link-local addresses, and URLs containing a username or password.
- Require a "I own this site or have permission to scan it" confirmation and store its time.
- Rate-limit scan creation and token attempts.
- Treat all text from scanned sites as untrusted and escape it.
- Report pages are `noindex`. A revoked link returns 404.

## 11. Phases and acceptance
| Phase | Done when |
|---|---|
| 1. One page | A public URL produces a saved report at `/r/:slug` with medians and top 3 fixes |
| 2. Before/after | The demo is scanned, fixed, redeployed and rescanned, and the report shows the verdicts from section 7 |
| 3. Three pages + MCP | A report holds 3 pages and all 3 tools work from VS Code against a preview URL |
| 4. Validation (owner does this) | 5 freelancers or clients read a report and say what they would do next |

Tests: parser against the fixture, median and range, comparison verdicts, URL validation, atomic run claiming, revoked link.
