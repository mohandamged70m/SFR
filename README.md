# Site Fix Report

Proof-of-fix performance reports: a freelancer enters a page URL, gets a
shareable report a non-technical client understands (what to fix, why it
matters), and a before/after comparison after the fix. Built on PageSpeed
Insights (lab data only), with medians and ranges so noise is never sold
as improvement. See `docs/SPEC.md` — the source of truth.

**Status: foundation only (Task 2).** No scanning, no real API calls, no
database connection yet. Phase 1 (one page → saved report) is next.

## Setup

Requirements: Node.js >= 22.19.

```powershell
npm.cmd install
Copy-Item .env.example .env.local   # then fill in values yourself — never commit .env.local, never paste secrets in chat
npm.cmd run dev                     # http://localhost:3000
```

On systems where PowerShell blocks `npm.ps1`, use `npm.cmd` as above.

Environment variables (names only in `.env.example`): `PSI_API_KEY`,
`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SCAN_TOKEN`, `APP_URL` — all
server-side only. `getServerEnv()` (`src/lib/env.ts`) validates lazily and
names any missing variable; nothing runs at import/build time.

## Commands

| Command | What it does |
|---|---|
| `npm.cmd run dev` | Dev server |
| `npm.cmd run build` | Production build |
| `npm.cmd run start` | Start production build |
| `npm.cmd run lint` | ESLint (Next.js flat config) |
| `npm.cmd run typecheck` | `tsc --noEmit` (strict) |
| `npm.cmd test` | Vitest: URL validation, median/range, comparison verdicts, env |
| `npm.cmd run mcp` | MCP skeleton on stdio — all 3 tools return "not implemented" |

## Layout

- `app/` — Next.js App Router (UI + API routes come in later phases)
- `src/lib/` — env validation, Supabase server client, URL validation (§10), stats/comparison (§5/§7)
- `supabase/migrations/` — first migration (§3 + atomic `claim_next_run` from §4, RLS on, no public policies). **Written, not run against any remote database.**
- `mcp/` — MCP server skeleton (§9): `audit_page`, `compare_runs`, `get_report`
- `fixtures/` — empty until Phase 1 captures one real PageSpeed response (§6)
- `tests/` — Vitest tests
- `docs/` — `SPEC.md`, `PROMPT.md`, `tasks/TaskN.md` (task texts), `brief/TaskN-brief.md` (what was done / what to check)

## Not yet

PageSpeed calls, report pages, UI beyond the placeholder homepage, MCP
tool implementations, and the demo restaurant page. No migrations have
been run anywhere. See the briefs in `docs/brief/`.
# SFR
