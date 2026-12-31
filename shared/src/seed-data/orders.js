import { menuItems } from './menuItems.js';

// Sample orders so the kitchen board (BOH-02), sales dashboard (BOH-10) and passport (RWD-02)
// have something to render before the real API exists. Times are minutes before "now".
const dish = (name) => menuItems.find((m) => m.name === name);
const line = (name, qty = 1, options = [], notes = '') => {
  const d = dish(name);
  return { menuItemName: d.name, restaurant: d.restaurant, priceCents: d.priceCents, qty, options, notes };
};

export const sampleOrders = [
  { number: 1041, diner: 'maya@diner.test', restaurant: 'halsted-smokehouse', status: 'placed', minutesAgo: 3, lines: [line('Brisket Plate', 1, ['Mac & cheese', 'Collard greens']), line('Banana Pudding')] },
  { number: 1042, diner: 'andre@diner.test', restaurant: 'halsted-smokehouse', status: 'placed', minutesAgo: 1, lines: [line('Hot Link Sandwich', 2, ['Hot'], 'Extra onions please')] },
  { number: 1038, diner: 'grace@diner.test', restaurant: 'halsted-smokehouse', status: 'cooking', minutesAgo: 12, lines: [line('Burnt Ends'), line('Smoked Mac & Cheese', 2)] },
  { number: 1036, diner: 'luis@diner.test', restaurant: 'halsted-smokehouse', status: 'cooking', minutesAgo: 22, lines: [line('Brisket Plate', 2, ['Baked beans', 'Cornbread'])] },
  { number: 1033, diner: 'priya@diner.test', restaurant: 'halsted-smokehouse', status: 'ready', minutesAgo: 27, lines: [line('Hot Link Sandwich', 1, ['Mild'])] },
  { number: 1029, diner: 'maya@diner.test', restaurant: 'halsted-smokehouse', status: 'out_for_delivery', minutesAgo: 35, lines: [line('Burnt Ends', 1), line('Banana Pudding', 2)] },
  { number: 1020, diner: 'maya@diner.test', restaurant: 'la-fuerza-pilsen', status: 'delivered', minutesAgo: 60 * 26, lines: [line('Al Pastor Tacos (3)', 2, ['Hot']), line('Horchata')] },
  { number: 1015, diner: 'maya@diner.test', restaurant: 'wentworth-noodle', status: 'delivered', minutesAgo: 60 * 50, lines: [line('Soup Dumplings (8)'), line('Bubble Milk Tea')] },
  { number: 1011, diner: 'maya@diner.test', restaurant: 'hyde-park-jollof', status: 'delivered', minutesAgo: 60 * 75, lines: [line('Party Jollof with Chicken', 1, ['Medium']), line('Puff-Puff (6)')] },
  { number: 1007, diner: 'maya@diner.test', restaurant: 'halsted-smokehouse', status: 'delivered', minutesAgo: 60 * 98, lines: [line('Brisket Plate', 1, ['Mac & cheese', 'Baked beans'])] },
  { number: 1003, diner: 'luis@diner.test', restaurant: 'devon-spice-route', status: 'delivered', minutesAgo: 60 * 120, lines: [line('Chicken Tikka Masala', 1, ['Medium']), line('Garlic Naan', 2)] },
];

// Diner photo submissions for the review queue (R5) and the Feature Curator agent (RWD-07)
export const samplePhotos = [
  { diner: 'maya@diner.test', restaurant: 'halsted-smokehouse', dish: 'Brisket Plate', caption: 'That smoke ring though. Bark for days.', status: 'featured' },
  { diner: 'grace@diner.test', restaurant: 'halsted-smokehouse', dish: 'Burnt Ends', caption: 'Burnt ends glistening like candy 🔥', status: 'pending' },
  { diner: 'andre@diner.test', restaurant: 'halsted-smokehouse', dish: 'Hot Link Sandwich', caption: 'lunch', status: 'pending' },
  { diner: 'luis@diner.test', restaurant: 'halsted-smokehouse', dish: 'Banana Pudding', caption: 'Ordered one, ate it in the car, ordered another. No regrets.', status: 'pending' },
  { diner: 'priya@diner.test', restaurant: 'halsted-smokehouse', dish: 'Smoked Mac & Cheese', caption: 'Check out my mixtape at my profile!!! follow 4 follow', status: 'pending' },
  { diner: 'maya@diner.test', restaurant: 'la-fuerza-pilsen', dish: 'Al Pastor Tacos (3)', caption: 'Pineapple on the trompo, as God intended.', status: 'featured' },
];
