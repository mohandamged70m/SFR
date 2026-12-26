# Task 1: understand, then discuss. Do not build yet.

## Context
I'm a freelancer building Site Fix Report. A freelancer enters a page URL and gets a shareable report that a non-technical client understands: what to fix, why it matters, and what changed after the fix. I want to use it in my portfolio and to show potential clients, before I have many of them.

The hard part is trust. Speed measurements vary between runs, and a report that presents noise as improvement is worse than no report.

## Rules for this step
- Do not write or edit code, create files, install packages, run migrations or deploy.
- You may read files in the repo and official documentation.
- Do not ask for secrets in chat.

## Read
1. SPEC.md: the source of truth for the product
2. AGENTS.md: how you must work
3. PROMPT.md: the build instructions for later. Do not start its steps yet.
4. Whatever else is in the repo

## Then reply with these sections

### 1. Understanding
The product in your own words: the two users, the problem, and what makes the report trustworthy. 5 lines at most.

### 2. Flow
Each step from entering a URL to the client reading before/after. For each step, say what is stored and what can fail.

### 3. Scope
What is in the first version, what is out, and what "done" means for each phase.

### 4. Measurement
Explain in plain words how you decide that a page improved. Give one example that counts as improved and one that does not. Label the numbers as made up.

### 5. Verification
Check these against current official docs: the PageSpeed Insights API response, Lighthouse insight audit ids, the MCP TypeScript SDK, the VS Code MCP config and your hosting's request time limit. For each, give the link, whether the spec matches, and anything you could not check.

### 6. Risks
The 3 biggest, each with the cheapest early test.

### 7. Gaps and disagreements
Anything unclear, contradictory or missing in the spec. If you would do something differently, say what, why and what it costs. Don't change the spec yourself.

### 8. Questions
5 at most, most important first, each with your recommended answer.

## How to talk with me
- Keep it short and concrete. No praise for the idea.
- Separate facts from the files, facts you checked and your assumptions.
- If I'm wrong, tell me directly.

Then stop and wait. We will discuss until I write "approved". After that, follow PROMPT.md, starting with a plan for phase 1 only.

## Owner instruction added with this task
All tasks given are to be saved as `docs/tasks/Task1.md`, `Task2.md`, and so on, plus a brief folder so the owner can read what was done and what they should check, all in Markdown.
