// One import for every piece of seed data.
// The server seed (server/src/seed/seed.js) writes these to MongoDB.
// The client's mock mode (client/src/api/mocks.js) serves them before the API exists.
export { restaurants } from './restaurants.js';
export { menuItems, slugifyDish } from './menuItems.js';
export { inventory } from './inventory.js';
export { supplierCatalog } from './suppliers.js';
export { users, promoCatalog, DEMO_PASSWORD } from './people.js';
export { sampleOrders, samplePhotos } from './orders.js';
