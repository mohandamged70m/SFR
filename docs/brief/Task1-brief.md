# Brief — Task 1: understand, then discuss

Task text: `docs/tasks/Task1.md`

## What was done
- Read `docs/SPEC.md`, `docs/PROMPT.md`, and `AGENTS.md` in full. Repo contained only those three files.
- Checked current official docs for: PageSpeed Insights API, Lighthouse 13 insight audits, MCP TypeScript SDK v2, VS Code MCP configuration, and Vercel/Next.js request-time limits.
- Replied with the 8 requested sections (Understanding, Flow, Scope, Measurement, Verification, Risks, Gaps, Questions). No code was written in Task 1.

## Key findings for you to confirm
- SPEC's PageSpeed field names match current docs, but Google's sample JSON is Lighthouse 3.2-era — never code against it; capture a real fixture first (SPEC §6).
- Lighthouse insight ids: Google's blog and its current 13.x config disagree on two ids (`use-cache-insight` vs `cache-insight`, `lcp-phases-insight` vs `lcp-breakdown-insight`). Fixture-first is mandatory.
- VS Code MCP config has moved: `.vscode/mcp.json` (`servers` + `inputs`) still works, but newer `.mcp.json` (`mcpServers`) is preferred for Copilot. Decide in Phase 3.
- SPEC names no hosting provider, so request-time limits could not be verified against your actual host/plan. If Vercel: `maxDuration` export, 300s Hobby / 800s Pro.

## What you should check
- [ ] The 5 questions in §8 of the Task 1 reply (hosting, brief/task file structure, top-3 ranking metric, VS Code config format, keys timing) — my recommended answers were assumed when you wrote "approve"; correct any of them.

## What you must do by hand
- Nothing for Task 1 itself. Keys come later via `.env.local` (see Task 2 brief) — never in chat.

## Not tested / not done
- No API call was made (no key). No code existed yet.
