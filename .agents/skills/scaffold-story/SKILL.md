---
name: scaffold-story
description: Start a CodeSquad Restaurant ticket end to end. Use when a student names a story ID (FOH-06, BOH-12, RWD-03, PLT-04) or says "start my story", "pick up my ticket" or "scaffold this issue". Reads the ticket, plans which layers it touches (database, backend, frontend, tests), makes the branch, then runs scaffold-model, scaffold-endpoint and scaffold-page in order.
---

# Scaffold a story

You are pairing with a student on one ticket. Follow AGENTS.md, especially **learning mode**: wire everything, leave the core logic as `TODO(<ID>)` with a hint, explain each file.

## 1. Read the ticket

1. Find the row in `docs/backlog.csv` whose `id` matches (case-insensitive). If the student gave an issue number instead, run `gh issue view <n>` and read the ID from the title.
2. Tell the student, in plain words:
   - the story (who, what, why) in one sentence;
   - each acceptance criterion as a checkbox;
   - the mock-up frame (`D3`, `K2`...) and what it shows;
   - `depends_on`: for each dependency, check whether it is built. A dependency is **not** built if its ID still appears in a `notBuiltYet('<ID>')` stub or a `StoryPlaceholder` stories list: `grep -rn "<DEP-ID>" server/src client/src`.
3. If a dependency isn't built, stop and say so. Suggest using a mock (`client/src/api/mocks.js`) or pairing with whoever owns it. Don't build another squad's story.

## 2. Plan the layers

Decide which layers the ticket touches and show the plan as a short checklist before writing code:

| Layer | Touch it when the story... | Skill |
| --- | --- | --- |
| Database | needs a new collection, field, index, virtual or seed records | `scaffold-model` |
| Backend | names an `/api/...` route, or a `notBuiltYet('<ID>')` stub exists for it | `scaffold-endpoint` |
| Frontend | names a screen, component or mock-up frame, or a page shows a `StoryPlaceholder` for it | `scaffold-page` |
| Tests | always: at least one test per acceptance criterion that can be tested | inside each skill |

Sprints 1–5 are front end only (mock data). Sprint 6 adds Express; Sprint 7 adds Mongo and auth. Don't scaffold a layer the cohort hasn't been taught yet unless the ticket asks for it: check the `sprint` column.

List every file you plan to create or change, and flag any that need a Platform Guild review (`shared/`, `server/src/models/`, `server/src/app.js`, `client/src/shared/`, `client/src/App.jsx`, `docs/API.md`). Ask the student to confirm the plan.

## 3. Branch

```bash
git switch qa && git pull           # qa is the QA environment and the default branch
git switch -c feat/<ID>-<short-name>     # fix/, chore/ or test/ if that fits better
```

Short name: 2–4 lowercase words from the title, hyphenated (`feat/BOH-12-inventory-api`). If there are uncommitted changes, stop and ask what to do with them.

## 4. Build, bottom up

Run the layer skills in this order, finishing each before the next: **database → backend → frontend**. Bottom-up means each layer has something real to call. After each layer:

- run `npm test` (and the layer's Playwright spec if Mongo is available);
- suggest a commit, story ID first: `BOH-12 add inventory list route with ?low filter`.

## 5. Hand it back

Finish with:

1. **Acceptance map:** each criterion → the file and test that cover it, or `TODO(<ID>)` the student still owns.
2. **The student's TODOs**, in the order to do them, each with its hint.
3. **PR draft** filled from `.github/pull_request_template.md`: `Closes #<issue>`, story ID, 1–3 "What changed" bullets, how to test it. For UI work, remind them to paste a screenshot next to the mock-up.
4. **Three questions** a reviewer or Code Defense panel could ask about this code, so they can practise answering.

The PR's base branch is `qa`, never `main`. Never push or open the PR for them unless they ask; never merge at all.
