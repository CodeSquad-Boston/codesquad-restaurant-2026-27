import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { restaurants, menuItems, inventory, users, sampleOrders, samplePhotos, DEMO_PASSWORD, slugifyDish } from '@codesquad/shared/seed-data';
import { calcTotals } from '@codesquad/shared';
import { connectDB } from '../config/db.js';
import { Restaurant, MenuItem, InventoryItem, User, Order, Photo, PointsEntry, PurchaseOrder, Promo } from '../models/index.js';

// npm run seed  -> wipes the database and loads the demo world. Safe to run as often as you like.
await connectDB();
console.log('🧹 Clearing collections...');
await Promise.all([Restaurant, MenuItem, InventoryItem, User, Order, Photo, PointsEntry, PurchaseOrder, Promo].map((M) => M.deleteMany({})));

const restaurantDocs = await Restaurant.insertMany(restaurants);
const restaurantId = Object.fromEntries(restaurantDocs.map((r) => [r.slug, r._id]));
console.log(`🏪 ${restaurantDocs.length} restaurants`);

const menuDocs = await MenuItem.insertMany(menuItems.map((m) => ({ ...m, restaurant: restaurantId[m.restaurant] })));
const menuId = (restaurant, name) => menuDocs.find((m) => m.name === name && String(m.restaurant) === String(restaurantId[restaurant]))._id;
console.log(`🍽️  ${menuDocs.length} menu items`);

await InventoryItem.insertMany(inventory.map((i) => ({ ...i, restaurant: restaurantId[i.restaurant] })));
console.log(`📦 ${inventory.length} inventory rows`);

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
const userDocs = await User.insertMany(users.map((u) => ({ ...u, passwordHash, restaurant: u.restaurant ? restaurantId[u.restaurant] : undefined })));
const userId = Object.fromEntries(userDocs.map((u) => [u.email, u._id]));
console.log(`👤 ${userDocs.length} users (password for all: ${DEMO_PASSWORD})`);

const now = Date.now();
await Order.insertMany(
  sampleOrders.map((o) => {
    const lines = o.lines.map((l) => ({ menuItem: menuId(l.restaurant, l.menuItemName), name: l.menuItemName, priceCents: l.priceCents, qty: l.qty, options: l.options, notes: l.notes }));
    const placedAt = new Date(now - o.minutesAgo * 60_000);
    const diner = users.find((u) => u.email === o.diner);
    return {
      number: o.number,
      diner: userId[o.diner],
      restaurant: restaurantId[o.restaurant],
      lines,
      status: o.status,
      statusHistory: [{ status: 'placed', at: placedAt }, ...(o.status !== 'placed' ? [{ status: o.status, at: new Date(placedAt.getTime() + 5 * 60_000) }] : [])],
      totals: calcTotals({ lines, deliveryFeeCents: 399, tipPercent: 18 }),
      dropoff: { ...diner.home, address: 'Demo address' },
      placedAt,
    };
  }),
);
console.log(`🧾 ${sampleOrders.length} sample orders`);

const photoDocs = await Photo.insertMany(
  samplePhotos.map((p) => ({
    diner: userId[p.diner],
    restaurant: restaurantId[p.restaurant],
    menuItem: menuId(p.restaurant, p.dish),
    url: `/food/${slugifyDish(p.dish)}.svg`, // placeholder art until RWD-10 saves real uploads
    caption: p.caption,
    status: p.status,
  })),
);
// Featured photos already paid out their Stars, so the ledger matches the photos.
await PointsEntry.insertMany(photoDocs.filter((p) => p.status === 'featured').map((p) => ({ user: p.diner, amount: 50, reason: 'featured-photo', ref: p._id })));
await PointsEntry.create({ user: userId['maya@diner.test'], amount: 120, reason: 'adjustment' }); // welcome bonus so Maya can try a redemption
console.log(`📸 ${photoDocs.length} photos + Stars ledger`);

console.log('✅ Seed complete. Try GET http://localhost:4000/api/restaurants');
await mongoose.disconnect();
