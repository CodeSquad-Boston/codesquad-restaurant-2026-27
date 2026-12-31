// Demo accounts. The seed hashes "password123" for all of them.
// Managers are tied to one restaurant; diners are tied to none.
export const DEMO_PASSWORD = 'password123';

export const users = [
  { name: 'Maya Robinson', email: 'maya@diner.test', role: 'diner', home: { lat: 41.8381, lng: -87.6455 } },
  { name: 'Luis Ortega', email: 'luis@diner.test', role: 'diner', home: { lat: 41.8569, lng: -87.6588 } },
  { name: 'Grace Chen', email: 'grace@diner.test', role: 'diner', home: { lat: 41.8531, lng: -87.6342 } },
  { name: 'Andre Williams', email: 'andre@diner.test', role: 'diner', home: { lat: 41.8191, lng: -87.6189 } },
  { name: 'Priya Patel', email: 'priya@diner.test', role: 'diner', home: { lat: 41.9961, lng: -87.6901 } },
  { name: 'Chef Ray', email: 'ray@halsted.test', role: 'manager', restaurant: 'halsted-smokehouse' },
  { name: 'Chef Rosa', email: 'rosa@lafuerza.test', role: 'manager', restaurant: 'la-fuerza-pilsen' },
  { name: 'Chef Wei', email: 'wei@wentworth.test', role: 'manager', restaurant: 'wentworth-noodle' },
  { name: 'Chef Dee', email: 'dee@bronzeville.test', role: 'manager', restaurant: 'bronzeville-soul' },
  { name: 'Chef Marco', email: 'marco@loganlab.test', role: 'manager', restaurant: 'logan-pizza-lab' },
  { name: 'Chef Jess', email: 'jess@westloop.test', role: 'manager', restaurant: 'west-loop-greens' },
  { name: 'Chef Arjun', email: 'arjun@devon.test', role: 'manager', restaurant: 'devon-spice-route' },
  { name: 'Chef Ade', email: 'ade@jollof.test', role: 'manager', restaurant: 'hyde-park-jollof' },
];

// Squad Rewards promo catalog (RWD-04): what Stars can buy
export const promoCatalog = [
  { id: 'five-off', title: '$5 off any order', starsCost: 200, discountCents: 500 },
  { id: 'free-delivery', title: 'Free delivery', starsCost: 150, discountCents: 399 },
  { id: 'ten-off', title: '$10 off orders over $30', starsCost: 350, discountCents: 1000, minSubtotalCents: 3000 },
];
