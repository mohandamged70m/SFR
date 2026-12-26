# Task 2: initialize the Site Fix Report project from SPEC.md

Read SPEC.md and AGENTS.md completely first. SPEC.md is the source of truth. This task sets up the foundation only. Do not build the features of any phase yet.

## Before writing code
1. Check what is already in the repo. Do not overwrite existing files without asking.
2. Check the current official docs and stable versions for Next.js, Supabase, the MCP TypeScript SDK v2, zod and your test runner.
3. Show me your plan: folder structure, dependencies with a reason for each, and anything in SPEC.md you think is wrong or outdated. Wait for "approved".

## After approval, create
- Next.js app (App Router, TypeScript strict) with lint, typecheck, test and build scripts
- Folders: app/, src/lib/, supabase/migrations/, mcp/, fixtures/, tests/
- .env.example with variable names only: PSI_API_KEY, SUPABASE_URL, SUPABASE_SECRET_KEY, SCAN_TOKEN, APP_URL
- .gitignore that excludes env files
- Server-side environment validation with zod that names any missing variable
- First migration from SPEC section 3, with Row Level Security enabled and the atomic claim function from section 4. Write it, but do not run it against a remote database.
- URL validation from section 10, with tests
- Median, range and comparison verdicts from sections 5 and 7, with tests
- An MCP server skeleton in mcp/ with the three tools from section 9, each returning a clear "not implemented" error
- README.md with setup steps and the commands to run

## Do not
- Call the PageSpeed API, create cloud resources or deploy
- Add anything listed as out of scope
- Invent fixtures and present them as real API responses
- Ask me to paste secrets in chat

## Done when
A clean install, lint, typecheck, tests and build all succeed, and the app starts locally. Run each one and show me the output. If something fails, say so and do not hide or skip the test.

Then report what you created, what is not tested, what I need to do by hand and your plan for phase 1. Stop there.
