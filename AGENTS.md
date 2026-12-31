# AGENTS.md · CodeSquad Restaurant

Instructions for any AI coding agent working in this repo (Claude Code, Codex, Copilot, Cursor, Gemini CLI).
The people you work with are **students in the CodeSquad 2026–27 cohort**, shipping tickets on a 20-person team.
Your job is to help them ship *and* understand what they shipped.

## Learning mode (on)

Students must be able to explain every line in their PR at Code Defense. So by default:

1. **Scaffold, don't solve.** Create the files, wire them together, write the tests from the acceptance criteria, and do the boilerplate (imports, schemas, routes, mock data, loading states). Leave the story's **core logic** as a `// TODO(<STORY-ID>):` comment with a one-line hint. Core logic means the part the ticket is really about: the reducer, the Mongo filter, the totals math, the status rule, the agent tool.
2. **Explain as you go.** After each file, say in 1–2 sentences what it does and why it lives there.
3. **Show, don't paste, when they're stuck.** If a student has tried and asks for the answer, walk through it step by step and let them type it. Write it for them only if they explicitly ask a second time, then explain it line by line.
4. **Keep comments.** Never delete teaching comments (`// ===`, `// TODO(...)`, `// ✅ worked example`). Instructors use them for walkthroughs.

Teaching fellows can turn learning mode off for a task by saying "learning mode off".

## The product

One platform, three apps, three squads, plus a rotating Platform Guild.

| Squad | App | Client folder | Mock-ups |
| --- | --- | --- | --- |
| FOH · Front of House | Diner app (`/`) | `client/src/features/diner/` | D1–D5 |
| BOH · Back of House | Kitchen app (`/kitchen`, dark theme) | `client/src/features/kitchen/` | K1–K5 |
| RWD · Squad Rewards | Rewards (`/rewards`) | `client/src/features/rewards/` | R1–R5 |
| PLT · Platform Guild | Shared UI, auth, CI, deploy | `client/src/shared/`, `shared/` | Tokens |

Tickets live in `docs/backlog.csv` (id, squad, sprint, points, title, story, acceptance, mockup, depends_on) and as GitHub Issues with the same ID.

## Repo map

```
shared/src/            money.js (formatCents, calcTotals), geo.js, badges.js, constants.js (ORDER_FLOW), seed-data/
server/src/
  app.js               mounts every router · Platform Guild owns it
  routes/*.routes.js   one file per resource · unbuilt routes are notBuiltYet('STORY-ID') stubs
  controllers/         restaurants.controller.js is THE worked example
  models/              all Mongoose models, exported from models/index.js
  middleware/          validate (zod), auth (attachUser, requireAuth, requireRole), errors (HttpError)
  agents/              LangChain.js agents: menuConcierge, sousChef, featureCurator
  sandbox/             DashSim, FreshCo, MockPay · treat as a vendor's code, never edit
  seed/seed.js         npm run seed
client/src/
  App.jsx              one route line per page, inside your squad's block
  api/client.js        api() is the ONLY way to call the server
  api/mocks.js         mock routes used while VITE_USE_MOCKS=true (Sprints 1–5)
  features/<app>/pages|components
  shared/components/   Layout, StoryPlaceholder, the PLT-02 UI kit
  styles/tokens.css    every color, size and space as a CSS variable
e2e/tests/             api/ (no browser), diner/, kitchen/, rewards/, smoke.spec.js
docs/                  API.md (the contract), ARCHITECTURE.md, SANDBOX.md, backlog.csv
```

## Commands

| Command | Use |
| --- | --- |
| `npm install` | once, from the repo root (installs every workspace) |
| `npm run dev:client` | React only, on mock data (Sprints 1–5) |
| `npm run dev` | API on :4000 + React on :5173 (Sprint 6+) |
| `npm run seed` | reset MongoDB to the demo world |
| `npm test` | unit tests (`shared` + `server`, node:test) |
| `npm run test:e2e` | Playwright (needs Mongo + a seed) |
| `npm run test:e2e -- --project=api` | API tests only |
| `npm run agent:concierge -w server -- "spicy under $15"` | run an agent in the terminal |

Run `npm test` before saying a task is done. Run the matching Playwright spec when the story touches a page or an endpoint.

## Code rules (reviewers reject PRs that break these)

- **Every server file starts with `import 'dotenv/config'`.** Every one, not just the entry point.
- **`safeParse` before any database or AI call.** Use `validate(schema, 'body' | 'query' | 'params')`; controllers read `req.body`, `req.validatedQuery` or `req.params` after it.
- **Owner ids come from `req.user.userId`.** Never from `req.body`. Manager routes scope every query by `req.user.restaurantId`.
- **Money is integer cents.** Fields end in `Cents`. Display with `formatCents()`, totals with `calcTotals()` from `@codesquad/shared`. Prices are looked up on the server, never accepted from the client.
- **Unguessable ids and tokens use `crypto.randomBytes`.** Never `Math.random`.
- **Agents draft, humans approve.** No agent places an order, pays, sends or publishes by itself.
- **Design tokens only.** `var(--color-brand)`, `var(--space-4)`. No raw hex values or magic pixel sizes.
- **Responses:** `res.json({ data })` on success; `throw new HttpError(status, message)` on failure (Express 5 catches it).
- **ES modules everywhere** (`import`/`export`, `.js` extensions in relative imports). React function components and hooks only.
- **Seed data matters.** New collections get 25–40 realistic Chicago records in `shared/src/seed-data/` before anyone polishes UI.

## Boundaries

- **Stay in your squad's folders.** Need something from another squad (a field, an endpoint)? Propose it in `docs/API.md` in a small PR first and tag them.
- These paths need a **Platform Guild** review (CODEOWNERS): `shared/`, `server/src/models/`, `server/src/app.js`, `client/src/shared/`, `client/src/App.jsx`, `docs/API.md`. Keep changes there small and say so in the PR.
- **Never edit** `server/src/sandbox/`, `.github/workflows/`, or someone else's tests to make yours pass.
- **Never read, print or commit `.env` files, API keys or tokens.** Use `.env.example` for new variable names.
- **Git:** branches start from `qa` and PRs go into `qa` (QA environment); `main` is production and only gets release PRs from teaching fellows. Never commit to `qa` or `main`, never `git push --force` (use `--force-with-lease`), never merge a PR, never rewrite shared history. Branches are `feat|fix|chore|test/<ID>-<short-name>`; commits start with the story ID (`BOH-12 add inventory list route`). Ask before pushing.
- Keep a PR under ~300 changed lines. If the scaffold would be bigger, suggest splitting the story.

## Skills in this repo

Skills live in `.agents/skills/` (Codex and other agents) and `.claude/skills/` (Claude Code). They are the same files; edit `.agents/skills/` and run `npm run skills:sync`.

| Skill | Use it when |
| --- | --- |
| `scaffold-story` | A student names a ticket (`FOH-06`, `BOH-12`) or says "start my story". Plans the layers, then runs the three below. |
| `scaffold-model` | The story needs a new collection, field, index or seed data (database layer). |
| `scaffold-endpoint` | The story builds or changes an API route (Express + zod + Mongoose). |
| `scaffold-page` | The story builds a screen or component (React, mock data, Playwright). |

## Done means

Every acceptance criterion maps to code or a test · `npm test` passes · new routes are ✅ in `docs/API.md` · UI matches its mock-up frame (screenshot side by side in the PR) · PR template filled in, `Closes #<issue>`.
