# How we work

Same flow as a real product team. Ticket → branch → PR into `qa` → review → merge → release to `main`.

## Our two environments

| Branch | Environment | Who merges into it | How |
| --- | --- | --- | --- |
| `qa` (the default branch) | **QA**: where the team tests features together | Any student, after 1 approval and green CI | Squash and merge your feature PR |
| `main` | **Production**: the live app | Teaching fellows, after 1 approval and green CI | A release PR from `qa`, merged with a merge commit |

Nobody pushes straight to `qa` or `main`; GitHub blocks it. Every change arrives through a pull request.

## 1. Pick up a ticket

- Take an issue from **your squad's column** on the project board and assign yourself.
- Move it to **In progress**. One ticket at a time.
- Read the acceptance criteria and open the mock-up it names **before** writing code.
- Stuck for more than 30 minutes? Post in your squad channel with what you tried.

## 2. Branch

Always from a fresh `qa`:

```bash
git switch qa && git pull
git switch -c feat/FOH-06-cart-reducer
```

Branch names: `feat/<ID>-<short-name>`, `fix/<ID>-<short-name>`, `chore/<ID>-<short-name>`, `test/<ID>-<short-name>`.

## 3. Commit

Small commits, present tense, story ID first:

```
FOH-06 add cartReducer with ADD_ITEM and REMOVE_ITEM
FOH-06 persist cart to localStorage
```

## 4. Stay up to date: rebase, don't merge

Twenty people merge into `qa`. Pull it into your branch at least once a day:

```bash
git fetch origin
git rebase origin/qa
# conflict? open the file, keep BOTH people's work, then:
git add <file> && git rebase --continue
git push --force-with-lease
```

`--force-with-lease` (never plain `--force`) refuses to overwrite a teammate's push.

## 5. Open a pull request

- **Base branch: `qa`** (it's the default, so GitHub picks it for you). Never open a feature PR into `main`.
- Fill in the template, including a **screenshot next to the mock-up** for UI work.
- Link the issue (`Closes #42`) so it closes on merge.
- Keep it under ~300 changed lines. Bigger? Split the story.

## 6. Review

- Every PR needs **1 approval from a squadmate** who didn't write it. Changes to `shared/`, `server/src/models/`, `server/src/app.js`, `client/src/App.jsx` or `docs/API.md` also need a **Platform Guild** approval (CODEOWNERS adds them automatically).
- Reviewers: check it against the acceptance criteria, run it locally, leave at least one specific comment. "LGTM" alone isn't a review.
- Authors: answer every comment. Push fixes as new commits; don't force-push during review.

## 7. Merge

**Squash and merge** into `qa` once CI is green and it's approved. The branch is deleted for you. Check your feature on the QA site.

## 8. Release to production

At the end of each sprint, a teaching fellow opens a release PR from `qa` into `main` titled `Release S<n>`. The squads demo from QA first; anything broken gets a `fix/` ticket before the release merges. Release PRs use **Create a merge commit** (not squash), so `qa` and `main` keep the same history.

**Hotfix** (production is broken and can't wait): branch `fix/<ID>-<name>` from `main`, PR into `main`, then open a second PR from `main` into `qa` so QA gets the fix too.

## Cross-squad changes

Need something from another squad (a new field, a new endpoint)? Don't edit their folder.

1. Propose it in `docs/API.md` in its own small PR and tag that squad.
2. They approve the contract, then either squad builds it.

## Code rules we review for

- Server files start with `import 'dotenv/config'`.
- `safeParse` (zod) every input before it reaches the database or an AI model. The `validate()` middleware does this for you.
- Owner ids come from `req.user.userId`. Never from `req.body`.
- Money is integer cents. Use `formatCents()` and `calcTotals()` from `@codesquad/shared`.
- Tokens and ids that must be unguessable come from `crypto.randomBytes`, never `Math.random`.
- AI agents draft; humans approve. No agent places an order, pays, or publishes on its own.
- Use the design tokens (`var(--color-brand)`), never raw hex values.
