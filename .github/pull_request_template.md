## Story
Closes #<!-- issue number --> · Story ID: <!-- e.g. FOH-06 -->

## What changed
<!-- 1-3 bullets a teammate can read in 30 seconds -->
-

## Mock-up match
<!-- Paste a screenshot of your screen next to the mock-up (D1, K2, R3...). UI PRs without one get sent back. -->

## How to test it
1. `git checkout <your-branch> && npm install`
2.
3.

## Checklist
- [ ] Every acceptance criterion in the story is met (tick them on the issue too)
- [ ] I only changed files my story needs (no drive-by reformatting)
- [ ] Base branch is `qa`, rebased on the latest `qa`, no merge conflicts
- [ ] Server files start with `import 'dotenv/config'`; inputs are `safeParse`d before any DB or AI call
- [ ] Owner ids come from `req.user.userId`, never `req.body`
- [ ] `npm test` passes; I added or updated a test where it made sense
- [ ] No secrets, API keys or `.env` files committed
