# 🍽️ CodeSquad Restaurant

One restaurant platform, three apps, twenty developers.

| App | Who uses it | Squad |
| --- | --- | --- |
| **Diner app** (`/`) | Hungry Chicagoans browsing menus, paying, tracking a driver | Front of House (FOH) |
| **Kitchen app** (`/kitchen`) | Chefs running the order board, inventory and supplier orders | Back of House (BOH) |
| **Squad Rewards** (`/rewards`) | Diners collecting passport stamps, badges and Stars for meal photos | Squad Rewards (RWD) |

Built with **M**ongoDB, **E**xpress, **R**eact, **N**ode, Playwright and LangChain.js. Each squad also ships one AI agent.

---

## Quick start

You need Node 22+ and Git. MongoDB only from Sprint 6 on.

```bash
git clone https://github.com/CodeSquad-Boston/codesquad-restaurant-2026-27.git
cd codesquad-restaurant-2026-27
npm install                      # installs every workspace at once
cp client/.env.example client/.env
npm run dev:client               # http://localhost:5173, running on mock data
```

That's all you need for Sprints 1 to 5. The client reads seed data from `shared/` until you flip `VITE_USE_MOCKS=false`.

**From Sprint 6 (the API):**

```bash
cp server/.env.example server/.env     # then set MONGODB_URI (Atlas free tier is fine)
npm run seed                           # 8 restaurants, 40 dishes, 13 users, orders, photos
npm run dev                            # API on :4000 + React on :5173
```

Every demo account's password is `password123`. Diners: `maya@diner.test`, `luis@diner.test`... Managers: `ray@halsted.test` (Halsted Street Smokehouse), `rosa@lafuerza.test`... (full list in `shared/src/seed-data/people.js`).

## How the repo is laid out

```
shared/   code BOTH sides import: order flow, money math, geo, badges, seed data
server/   Express API, Mongoose models, sandbox vendors, AI agents
client/   React app (Vite). Each squad owns one folder in src/features/
e2e/      Playwright tests (browser + API)
docs/     ARCHITECTURE.md, API.md (the contract), SANDBOX.md, backlog.csv
AGENTS.md the rules every AI coding agent follows in this repo
.agents/skills/  scaffold skills (a copy lives in .claude/skills/ for Claude Code)
```

## The other repos (from Sprint 6)

In Sprints 6–7 each squad moves its AI agent into a service repo of its own, made from one template (PLT-10). This repo's API calls them over HTTP; the services never touch our database.

| Repo | Squad | Called by |
| --- | --- | --- |
| `codesquad-service-template` | Platform Guild | (the starting point for the other three) |
| `codesquad-concierge-service` | FOH | `POST /api/agents/concierge` |
| `codesquad-sous-chef-service` | BOH | `POST /api/agents/sous-chef` |
| `codesquad-curator-service` | RWD | `POST /api/agents/curator` |

Each service has its own `qa` and `main` branches and deploys to the same two environments.

## What's done and what's yours

This is a **walking skeleton**: the plumbing works end to end, the features don't exist yet.

- ✅ Done for you: monorepo, routing, design tokens, mock API, Express app + error handling + validation, all Mongoose models, seed data, auth middleware, three sandbox vendors (DashSim, FreshCo, MockPay), the payments adapter, the LLM and embedding plumbing, Playwright config, CI.
- 🚧 Yours: 104 user stories. Any unbuilt API route answers `501` with the story ID that builds it, and any unbuilt page shows which stories and mock-up it needs.

Two worked examples to copy: `GET /api/restaurants` (route, validation, controller) and `client/src/features/diner/pages/HomePage.jsx` (fetch, render, link).

## Working with an AI agent

You may use an AI coding agent (Claude Code, Codex, Copilot, Cursor) on your tickets. It reads **AGENTS.md** first, so it already knows our folders, our code rules and how we use Git.

The agent runs in **learning mode**: it scaffolds the files, wires them together and writes the tests, then leaves the heart of the story to you as a `TODO(<STORY-ID>)` with a hint. You'll defend every line at Code Defense, so that part is yours.

Start any ticket with one sentence:

```
Use the scaffold-story skill for BOH-12.
```

| Skill | What it scaffolds |
| --- | --- |
| `scaffold-story` | Reads the ticket, checks its dependencies, plans the layers, makes your branch, then runs the three below in order |
| `scaffold-model` | Database: Mongoose model or field, indexes, 25–40 seed records, the `docs/API.md` type |
| `scaffold-endpoint` | Backend: zod schema, auth, route, controller (shaped like the restaurants worked example), API tests |
| `scaffold-page` | Frontend: page or component to match the mock-up, mock data, loading/error/empty states, a Playwright spec |

In Claude Code you can also type `/scaffold-story BOH-12`. In Codex, `$scaffold-story BOH-12`.

The agent never pushes, merges or touches `.env` files. You review its work like a teammate's PR: run it, read it, ask it why.

Changing a skill? Edit `.agents/skills/`, then run `npm run skills:sync` (CI fails if the two copies differ).

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API + React together |
| `npm run seed` | Reset the database to the demo world |
| `npm test` | Unit tests (shared + server) |
| `npm run test:e2e` | Playwright, starts both servers for you |
| `npm run agent:concierge -w server -- "spicy under $15"` | Run an agent from the terminal (also `agent:sous-chef`, `agent:curator`) |
| `node scripts/setup-repo.mjs --repo CodeSquad-Boston/codesquad-restaurant-2026-27` | Create the `qa` branch, make it the default and require 1 approval on `qa` and `main` (instructors, once) |
| `npm run skills:sync` | Copy `.agents/skills/` into `.claude/skills/` after editing a skill |
| `npm run issues -- --repo CodeSquad-Boston/codesquad-restaurant-2026-27 --project 3` | Load the 104 stories into GitHub Issues and onto the project board (instructors, once) |

## Environments

We run two copies of the app, one per long-lived branch:

| Branch | Environment | What it's for | Gets code from |
| --- | --- | --- | --- |
| `qa` | **QA** · `<QA site URL>` | Where the team tries features together before users see them | Your feature PRs, after 1 approval and green CI |
| `main` | **Production** · `<production site URL>` | The live app, what we demo and defend | A release PR from `qa` at the end of each sprint, after 1 approval and green CI |

```
feat/BOH-12-inventory-api ──PR──▶ qa (QA) ──release PR──▶ main (production)
```

- `qa` is the default branch: you branch from it and your PRs go into it.
- Both branches are protected: no direct pushes, no force-pushes, and every PR needs **1 approval** from someone who didn't write it, plus green CI.
- PLT-06 deploys both environments: each gets its own API and its own database, so testing on QA never touches production data.

Read **CONTRIBUTING.md** before your first PR.
