---
name: scaffold-page
description: Frontend layer for CodeSquad Restaurant. Use when a story builds a React screen or component, replaces a StoryPlaceholder, matches a mock-up frame (D1–D5, K1–K5, R1–R5), adds a mock API route, or needs a Playwright UI test.
---

# Scaffold a page or component (frontend layer)

Follow AGENTS.md. The pattern to copy is `client/src/features/diner/pages/HomePage.jsx` (fetch → render → link). Open it and the mock-up frame the ticket names before writing anything.

## 1. Find where it goes

- `grep -rn "<ID>" client/src` shows the `StoryPlaceholder` page this story replaces.
- Pages: `client/src/features/<diner|kitchen|rewards>/pages/<Name>Page.jsx`. Components: the same feature's `components/` folder. Only a component every squad uses goes in `client/src/shared/components/` (Platform Guild review).
- A new page needs **one** `<Route>` line in `client/src/App.jsx`, inside the squad's block. Don't touch other blocks.

## 2. Data

- Always call the server through `api()` from `client/src/api/client.js`. Never `fetch` directly.
- Sprints 1–5 run on mocks. If `api()` throws "No mock for ...", add a route to `client/src/api/mocks.js` that returns **exactly** the shape in `docs/API.md`, built from `@codesquad/shared/seed-data`. Then switching to the real server changes nothing in the component.
- Handle three states every time: **loading** (mocks wait 250 ms on purpose), **error** (show `error.message`; a 501 has `error.story` naming the ticket that builds the route), **empty**.
- Money: `formatCents()` and `calcTotals()` from `@codesquad/shared`. Never do dollar math with floats.

## 3. Component shape

```jsx
import { useEffect, useState } from 'react';
import { formatCents } from '@codesquad/shared';
import { api } from '../../../api/client.js';

// K2 · Inventory (BOH-03, BOH-06, BOH-07). Matches mock-up K2.
export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/api/inventory')
      .then((data) => { setItems(data); setStatus('ready'); })
      .catch((err) => { setError(err); setStatus('error'); });
  }, []);

  if (status === 'loading') return <main className="container"><p>Loading inventory…</p></main>;
  if (status === 'error') return <main className="container"><p role="alert">Couldn't load inventory: {error.message}</p></main>;

  // TODO(BOH-06): filter by All / Low / Out using each item's status.
  //   Hint: keep the chosen filter in useState and derive the visible list; don't store it twice.
  return (
    <main className="container">
      <h1>Inventory</h1>
      {/* table matching K2 */}
    </main>
  );
}
```

Rules:
- Function components and hooks only. Lift state only as high as it needs to go; derive values instead of storing copies.
- **Styles use tokens only:** `var(--color-brand)`, `var(--space-4)`, `var(--radius-md)`, `var(--text-lg)`. Kitchen screens get the dark theme from `[data-theme='kitchen']` in `tokens.css`, so the same variables just work there. No raw hex values, no new fonts.
- Use the PLT-02 UI kit (`Button`, `Card`, `Badge`, `Price`, `StarRating` in `client/src/shared/components/`) once it exists; until then build plain elements with tokens and leave `// PLT-02: swap for <Button>`.
- Accessible by default, which also makes Playwright easy: real `<button>`s and `<a>`s, a `<label>` on every input, one `<h1>` per page, `role="alert"` on errors, alt text on images.
- Copy and numbers come from the mock-up frame. Use the same labels so the screenshot matches.
- **Learning mode:** write the layout, data loading and states. Leave the interaction the story is about (the reducer, the filter, the drag, the form submit) as `TODO(<ID>)` with a hint.

## 4. Test

- Add `e2e/tests/<diner|kitchen|rewards>/<ID>-<short-name>.spec.js`. Find things the way a person would: `page.getByRole('button', { name: 'Add' })`, `getByLabel('Caption')`. One test per testable acceptance criterion.
- The `chromium` and `mobile` projects both run it, so check the layout at phone width too.
- Playwright runs the client with real data (`VITE_USE_MOCKS=false`) and needs Mongo + a seed. Before Sprint 6, tell the student the spec is ready for when the API lands, and have them check by hand with `npm run dev:client`.

## 5. Finish

- Delete the `StoryPlaceholder` (and its import) once the page renders real content.
- Run `npm run build` to catch import mistakes, and `npm test`.
- Remind the student to put a screenshot next to the mock-up frame in the PR, at desktop and phone width.
- Suggest a commit: `<ID> build <Component> to match <frame>`.
