# Brief — Task 2: initialize the Site Fix Report project

Task text: `docs/tasks/Task2.md`. Plan was shown and approved before coding. Foundation only — no Phase 1 features.

## What was done
- **Next.js app** (App Router, TypeScript strict): `app/layout.tsx`, `app/page.tsx` (placeholder), `app/globals.css`. Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `mcp`.
- **Folders:** `app/`, `src/lib/`, `supabase/migrations/`, `mcp/`, `fixtures/` (only a `.gitkeep` note — no invented fixture), `tests/`, plus `docs/tasks/` and `docs/brief/`.
- **`.env.example`** with variable names only (`PSI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SCAN_TOKEN`, `APP_URL`) and **`.gitignore`** excluding `.env*` (except the example).
- **Env validation** (`src/lib/env.ts`, zod): lazy — runs only when called, names every missing/invalid variable. `src/lib/supabase.ts` is a lazy server-only client factory (not called anywhere yet).
- **First migration** (`supabase/migrations/20261226000000_initial_schema.sql`): tables from SPEC §3 with constraints (slug ≥22 chars, unique page label per report, status checks, score 0–100, unique run idx per scan), RLS enabled on all tables with no policies (+ revoke from anon/authenticated), and `claim_next_run()` (§4): `FOR UPDATE SKIP LOCKED`, reclaims runs stuck in `running` past the timeout, max 2 attempts. **Written only — not run against any database.**
- **URL validation** (`src/lib/url-validation.ts`, SPEC §10): http/https only, rejects credentials, localhost, private/loopback/link-local/CGNAT/reserved IP literals (incl. IPv4-mapped IPv6), bare intranet hostnames. String checks only — no DNS resolution (documented residual SSRF limit in the file header).
- **Stats** (`src/lib/stats.ts`, SPEC §5/§7): median, min–max summary, directional verdicts requiring non-overlapping ranges, and the comparability gate (strategy + Lighthouse major version).
- **MCP skeleton** (`mcp/server.ts`, SDK v2 `@modelcontextprotocol/server` + `zod/v4`): tools `audit_page`, `compare_runs`, `get_report`, each returning "not implemented" with `isError: true`. Logs to stderr only.
- **README.md** with setup and commands. Note: PowerShell blocks `npm.ps1` on this machine — use `npm.cmd`.

## Versions (checked on npm registry, Dec 2026)
Next.js 16.5.3, React 19.3.1, zod 4.6.7, `@modelcontextprotocol/server` 2.6.0, `@supabase/supabase-js` 2.121.0, Vitest 5.1.2, tsx 4.23.16, ESLint 10.17.0, TypeScript 5.9.3 (chosen over the newest 7.x for Next 16 compatibility), Node v26.15.1 locally.

## Commands run and output
- `npm.cmd install` → `added 378 packages … found 0 vulnerabilities` (one warning: esbuild's postinstall script is pending allow-list approval in this npm version; tests/build ran without it).
- `npm.cmd run lint` → clean, no findings.
- `npm.cmd run typecheck` → clean.
- `npm.cmd test` → first run 38/40 passed; 2 URL tests failed (IPv6 link-local `fe80::/10` mask bug + IPv4-mapped IPv6 normalised to hex by the URL parser). Fixed the parser, not the tests → **40/40 passed (3 files)**.
- `npm.cmd run build` → success; routes `/` and `/_not-found` prerendered static. (Next auto-added `.next/dev/types/**` + the next plugin to `tsconfig.json`; kept.)
- App start: `next start -p 3100`, fetched `http://localhost:3100/` → placeholder homepage HTML served; server then stopped.
- MCP smoke test (JSON-RPC over stdio): `initialize` OK, `tools/list` returned all 3 tools, `tools/call get_report` → `"Tool \"get_report\" is not implemented yet."` with `isError: true`.

## What you should check
- [ ] `package.json` dependency list and versions vs the plan you approved.
- [ ] The migration SQL, especially: slug length rule, `attempts <= 2` check, and the decision that a discarded cached PSI copy still consumes an attempt (SPEC §4 is ambiguous here — reclaim/retry semantics for Phase 1 to confirm).
- [ ] That the top-3 ranking-metric decision (assumed: LCP saving primary, then FCP, then TBT) is right for you — it is not implemented yet, so now is the cheap time to change it.
- [ ] `.env.example` names match what you will put in `.env.local`.

## What you must do by hand
- Create `.env.local` from `.env.example` when Phase 1 starts (Supabase URL + **secret** key — current format `sb_secret_…`, see https://supabase.com/docs/guides/api/api-keys — plus a PageSpeed API key). Never paste secrets in chat or commit them.
- Decide the hosting provider/plan (open question from Task 1) before Phase 1 measures real PSI call durations.
- Approve running the migration against your Supabase project when we get there — it has not been run anywhere.

## Not tested
- Migration SQL and `claim_next_run()` against a real Postgres (no database exists yet; needs a local Postgres or your Supabase project + your go-ahead).
- PageSpeed API calls (no key — by design; `fixtures/psi-sample.json` does not exist yet and nothing was invented).
- Supabase client, MCP tool behaviour beyond the skeleton responses, and anything requiring keys.

## Plan for Phase 1 (next, after your approval)
1. You provide keys via `.env.local`; run the migration (with your explicit OK), verify RLS with the anon key returning nothing.
2. One manual PSI call on a real page → save `fixtures/psi-sample.json` (key removed) → write the parser + rule table (top-3 by `metricSavings` from the median-LCP run) against that fixture, tests first.
3. `POST /api/scans` + `/step` loop with the atomic claim, duplicate-`fetchTime` discard, and timeout reclaim; token cookie on `/`.
4. Public `/r/:slug` page with medians, ranges, top-3 fixes, "how we measured". Done = SPEC §11 Phase 1.
