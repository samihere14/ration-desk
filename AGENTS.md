# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a web app for a welfare desk in Karachi. Volunteers register families, track food stock, give monthly ration and see monthly reports, so no family gets ration twice and stock never runs out without warning.
## 2. Tech and folders
Next.js with TypeScript.
`lib/ration-desk.ts`: business rules only (checks, calculations, data).
No pages, no localStorage, no console.log, no alert, no DOM code.
`app/`: pages and forms. Saving to and loading from localStorage happens here.
`tests/`: Vitest tests, one file per feature.
`specs/`: one folder per feature with spec.md, plan.md and tasks.md.
Every action in `lib/` returns a result object. It never shows anything on screen.

## 3. Commands
Install: `npm install`
Run the app: `npm run dev`, then open http://localhost:3000
Run tests: `npm test`
Check the build: `npm run build`

## 4. How we work
Before any task, read AGENTS.md, CLIENT-BRIEF.md and the feature's spec.md, plan.md and tasks.md.
Order is always: spec, plan, tasks, failing tests, then code.
Do only one task from tasks.md, then stop and tell me how to check it.
Never guess a rule the client did not give. Ask me first.
Do not add features the client did not ask for.
If code and spec disagree, tell me. The spec is fixed first, then the code.
When a client change comes, update the spec first, then tests, then code.

## 5. Code rules
Write small functions with clear names.
Never change function names, inputs or outputs in `lib/ration-desk.ts`.
Each desk keeps its own data. No global variables.
No new libraries or packages without asking me.
Do not change files that the task did not mention.

## 6. Testing rules
Write tests before the code. New tests must fail first with "Not built yet".
Every acceptance criterion has its own test, named with its ID, like "R3-a: ...".
Test normal cases and limits (at, just below, just above).
Test that a refused action changes nothing (data, stock, slip numbers).
Never delete a test, never add .skip or .only, never change an expected answer just to make a test pass.
If a test looks wrong, check the spec first. The expected answer comes from the spec.

## 7. Git rules
Never commit to main. One branch for each feature.
Commit spec, plan and tasks before any test or code.
Commit after every task with a clear message.
Every merge goes through a pull request with the template filled.

## 8. Safety and data
Show a CNIC masked everywhere on screen, like 42101-*******-1.
Use made-up names, phones and CNICs only. The repository is public.
Never put secrets, API keys or database URLs in code. Never commit .env.local.
If a command is risky or you do not understand it, stop and ask me.
Never delete files or rewrite Git history without asking.

## 9. A task is done when
The code matches the spec and plan, with no extra features.
`npm test` passes and `npm run build` passes.
Spec, plan, tasks and code still agree with each other.
The task is ticked [x] in tasks.md.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
`lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
