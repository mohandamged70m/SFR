You are building Site Fix Report, a tool that turns a page URL into a performance report a freelancer can show a client, with a before/after comparison after the fix.

Read `SPEC.md` and `AGENTS.md` completely before doing anything.

Why this matters: the report is only useful if a client can trust it. A simple product with honest, repeatable numbers is better than a feature-rich one that reports noise as improvement. When in doubt, choose the measurement rules in the spec over speed or polish.

Start like this:
1. Tell me what you understood in 5 lines, and list any conflicts or gaps you found in the spec.
2. List what you need from me. I expect: a PageSpeed Insights API key, a Supabase project (URL and secret key), and where to deploy. Tell me how to provide them through `.env.local`, not in chat.
3. Give a short plan for phase 1 only, then wait for my approval.

While you wait for keys you may scaffold the app, write migrations and write tests, but do not claim the scan works until you have run it against the real API.

At the end of each phase, report:
- what works, with the commands you ran and their results
- what is not tested
- what I have to do by hand
- the next step

For the demo (phase 2): create `/demo/restaurant` with a fictional restaurant and a large hero image that you generate yourself with a script (no downloaded photos). Deploy it and scan it first. Only then make the fix (correct size, modern format, responsive sources, high fetch priority) in a separate commit, redeploy and rescan. Report whatever the numbers show, even if the change is not clear.
