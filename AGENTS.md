# Rules for agents working on this repo

`SPEC.md` is the source of truth. If something is unclear or conflicts with a current API, say so and ask before changing the design.

## Working method
- One phase at a time (SPEC section 11). Stop after each phase and report.
- Plan the phase before coding. Keep commits small.
- Write tests first for parsing, statistics, comparison and URL validation.
- "Done" means you ran it. Show the command and its output. Say plainly what you could not test.

## Before using a library or API
Check its current official docs. Your training data may be out of date.
- MCP TypeScript SDK: v2 packages (`@modelcontextprotocol/server`, with `zod`), not the old `@modelcontextprotocol/sdk`. https://github.com/modelcontextprotocol/typescript-sdk
- PageSpeed Insights: https://developers.google.com/speed/docs/insights/v5/get-started
- VS Code MCP config: https://code.visualstudio.com/docs/agents/reference/mcp-configuration

## Code
- TypeScript strict. Validate all external input with zod.
- Database changes go in `supabase/migrations/`.
- Keep dependencies few. No ORM, queue service or auth library in this version.

## Ask the owner first
- Creating paid resources or a new cloud project
- Running a migration against a remote database
- Deploying to production
- Deleting data
- Adding anything listed as out of scope

## Never
- Commit secrets or print them in logs
- Make up measurements, fixtures presented as real, or passing test results
- Scan a site the owner has no permission to scan
