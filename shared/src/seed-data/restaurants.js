// 8 fictional restaurants placed in real Chicago neighborhoods.
// lat/lng are real, so the map (FOH-11) and DashSim distances make sense.
export const restaurants = [
  {
    slug: 'halsted-smokehouse', name: 'Halsted Street Smokehouse', cuisine: 'BBQ', neighborhood: 'Bridgeport',
    address: '3200 S Halsted St', lat: 41.8366, lng: -87.6462, rating: 4.7, priceLevel: 2, prepMinutes: 25,
    hours: { open: '11:00', close: '22:00' }, emoji: '🍖', color: '#8B3A1F',
    description: 'Low-and-slow brisket, hot links and burnt ends, smoked over hickory since sunrise.',
  },
  {
    slug: 'la-fuerza-pilsen', name: 'Taquería La Fuerza', cuisine: 'Mexican', neighborhood: 'Pilsen',
    address: '1800 S Blue Island Ave', lat: 41.8574, lng: -87.6603, rating: 4.8, priceLevel: 1, prepMinutes: 15,
    hours: { open: '09:00', close: '23:30' }, emoji: '🌮', color: '#C2410C',
    description: 'Handmade tortillas, al pastor off the trompo and salsas with real heat.',
  },
  {
    slug: 'wentworth-noodle', name: 'Wentworth Noodle House', cuisine: 'Chinese', neighborhood: 'Chinatown',
    address: '2200 S Wentworth Ave', lat: 41.8526, lng: -87.6319, rating: 4.6, priceLevel: 2, prepMinutes: 18,
    hours: { open: '11:00', close: '23:00' }, emoji: '🍜', color: '#B91C1C',
    description: 'Hand-pulled noodles, soup dumplings and a chili oil people drive across town for.',
  },
  {
    slug: 'bronzeville-soul', name: 'Bronzeville Soul Kitchen', cuisine: 'Soul Food', neighborhood: 'Bronzeville',
    address: '4300 S Martin Luther King Dr', lat: 41.8164, lng: -87.6167, rating: 4.9, priceLevel: 2, prepMinutes: 25,
    hours: { open: '11:00', close: '21:00' }, emoji: '🍗', color: '#92400E',
    description: "Fried chicken, smothered pork chops and Grandma Dee's peach cobbler.",
  },
  {
    slug: 'logan-pizza-lab', name: 'Logan Square Pizza Lab', cuisine: 'Pizza', neighborhood: 'Logan Square',
    address: '2600 N Milwaukee Ave', lat: 41.9289, lng: -87.7069, rating: 4.5, priceLevel: 2, prepMinutes: 22,
    hours: { open: '12:00', close: '01:00' }, emoji: '🍕', color: '#DC2626',
    description: 'Tavern-style thin crust cut in squares, plus a deep dish that needs a fork and a nap.',
  },
  {
    slug: 'west-loop-greens', name: 'West Loop Greens', cuisine: 'Healthy', neighborhood: 'West Loop',
    address: '900 W Randolph St', lat: 41.8843, lng: -87.6498, rating: 4.4, priceLevel: 2, prepMinutes: 12,
    hours: { open: '07:30', close: '20:00' }, emoji: '🥗', color: '#15803D',
    description: 'Grain bowls, big salads and cold-pressed juice for the lunch rush.',
  },
  {
    slug: 'devon-spice-route', name: 'Devon Avenue Spice Route', cuisine: 'Indian', neighborhood: 'West Ridge',
    address: '2500 W Devon Ave', lat: 41.9977, lng: -87.6923, rating: 4.7, priceLevel: 2, prepMinutes: 25,
    hours: { open: '11:30', close: '22:30' }, emoji: '🍛', color: '#CA8A04',
    description: 'Tandoori, biryani and dosas from the heart of Devon Avenue.',
  },
  {
    slug: 'hyde-park-jollof', name: 'Hyde Park Jollof Co.', cuisine: 'West African', neighborhood: 'Hyde Park',
    address: '1500 E 53rd St', lat: 41.7995, lng: -87.5888, rating: 4.8, priceLevel: 2, prepMinutes: 20,
    hours: { open: '11:00', close: '21:30' }, emoji: '🍲', color: '#EA580C',
    description: 'Smoky party jollof, suya skewers and puff-puff by the bag.',
  },
];

// Placeholder hero art lives in client/public/restaurants/
for (const r of restaurants) r.heroUrl = `/restaurants/${r.slug}.svg`;
