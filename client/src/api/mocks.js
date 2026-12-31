import { restaurants, menuItems, inventory, sampleOrders, samplePhotos, supplierCatalog, promoCatalog } from '@codesquad/shared/seed-data';

// Pretend API for Sprints 1-5. Shapes match docs/API.md, so switching to the real
// server (VITE_USE_MOCKS=false) shouldn't change any component.
// Add a route here when your page needs data the mock doesn't have yet.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const withIds = (rows, prefix) => rows.map((row, i) => ({ _id: `${prefix}${i + 1}`, ...row }));

const db = {
  restaurants: withIds(restaurants, 'r').map((r) => ({ ...r, isOpen: true })),
  menuItems: withIds(menuItems, 'm'),
  inventory: withIds(inventory, 'i'),
  orders: withIds(sampleOrders, 'o').map((o) => ({ ...o, placedAt: new Date(Date.now() - o.minutesAgo * 60_000).toISOString() })),
  photos: withIds(samplePhotos, 'p'),
};

const routes = [
  ['GET', /^\/api\/restaurants$/, () => db.restaurants],
  ['GET', /^\/api\/restaurants\/([\w-]+)$/, ([slug]) => db.restaurants.find((r) => r.slug === slug) ?? notFound()],
  ['GET', /^\/api\/restaurants\/([\w-]+)\/menu$/, ([slug]) => db.menuItems.filter((m) => m.restaurant === slug && m.isAvailable)],
  // The mock kitchen is always Halsted Street Smokehouse (manager: Chef Ray)
  ['GET', /^\/api\/kitchen\/orders$/, () => db.orders.filter((o) => o.restaurant === 'halsted-smokehouse' && o.status !== 'delivered')],
  ['GET', /^\/api\/inventory$/, () => db.inventory.filter((i) => i.restaurant === 'halsted-smokehouse')],
  ['GET', /^\/api\/purchase-orders\/catalog$/, () => supplierCatalog],
  ['GET', /^\/api\/kitchen\/photos$/, () => db.photos.filter((p) => p.restaurant === 'halsted-smokehouse')],
  ['GET', /^\/api\/rewards\/promos$/, () => promoCatalog],
  ['GET', /^\/api\/orders\/mine$/, () => db.orders.filter((o) => o.diner === 'maya@diner.test')],
];

function notFound() {
  const error = new Error('Not found (mock)');
  error.status = 404;
  throw error;
}

export async function mockRequest(fullPath, { method }) {
  await wait(250); // pretend network delay, so you build loading states
  const path = fullPath.split('?')[0];
  for (const [m, pattern, handler] of routes) {
    const match = method === m && path.match(pattern);
    if (match) return structuredClone(handler(match.slice(1)));
  }
  const error = new Error(`No mock for ${method} ${path}. Add one in client/src/api/mocks.js`);
  error.status = 501;
  throw error;
}
