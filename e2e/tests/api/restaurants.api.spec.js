import { test, expect } from '@playwright/test';

// API tests: no browser, just HTTP. `request` uses the api project's baseURL (http://localhost:4000).
test('GET /api/restaurants returns the 8 seeded restaurants', async ({ request }) => {
  const res = await request.get('/api/restaurants');
  expect(res.ok()).toBeTruthy();
  const { data } = await res.json();
  expect(data).toHaveLength(8);
  expect(data[0]).toEqual(expect.objectContaining({ slug: expect.any(String), lat: expect.any(Number), isOpen: expect.any(Boolean) }));
});

test('unknown restaurant is a 404 with a helpful message', async ({ request }) => {
  const res = await request.get('/api/restaurants/not-a-real-place');
  expect(res.status()).toBe(404);
  expect((await res.json()).error).toContain('not-a-real-place');
});

// TODO(FOH-19): test ?cuisine= and ?q= filters once FOH-13 ships.
