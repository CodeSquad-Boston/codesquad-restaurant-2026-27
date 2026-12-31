import { test, expect } from '@playwright/test';

// The smoke test: if this fails, nothing else matters. Keep it fast and boring.
test('diner home lists the seeded restaurants', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /restaurants near you/i })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Halsted Street Smokehouse' })).toBeVisible();
});

test('each section of the app opens', async ({ page }) => {
  for (const path of ['/kitchen', '/rewards']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});
