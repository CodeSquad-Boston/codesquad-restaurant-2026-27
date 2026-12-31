// ---------------------------------------------------------------
// Squad Rewards badge catalog. RWD-08 builds the rules engine below.
// The catalog (names, icons, descriptions) is fixed so FOH, BOH and RWD
// can all render badges from day one.
// ---------------------------------------------------------------
export const BADGES = [
  { id: 'first-bite', name: 'First Bite', icon: '🍽️', description: 'Get your first order delivered', goal: 1 },
  { id: 'cuisine-explorer', name: 'Cuisine Explorer', icon: '🧭', description: 'Order from 5 different cuisines', goal: 5 },
  { id: 'neighborhood-hopper', name: 'Neighborhood Hopper', icon: '🏙️', description: 'Order from 3 Chicago neighborhoods', goal: 3 },
  { id: 'night-owl', name: 'Night Owl', icon: '🦉', description: 'Place an order after 10pm', goal: 1 },
  { id: 'shutterbug', name: 'Shutterbug', icon: '📸', description: 'Share 3 meal photos', goal: 3 },
  { id: 'chefs-pick', name: "Chef's Pick", icon: '⭐', description: 'Get a photo featured by a restaurant', goal: 1 },
];

/**
 * TODO(RWD-08): Return every badge with { ...badge, progress, earned }.
 *
 * @param {object} input
 * @param {Array} input.orders  delivered orders, each with { restaurant: { cuisine, neighborhood }, placedAt }
 * @param {Array} input.photos  the diner's photos, each with { status: 'pending' | 'featured' | 'rejected' }
 *
 * Rules: keep this a PURE function (no fetch, no database, no Date.now()) so the
 * client and server get the same answer and it's easy to unit test.
 */
export function computeBadges({ orders = [], photos = [] } = {}) {
  void orders;
  void photos;
  return BADGES.map((badge) => ({ ...badge, progress: 0, earned: false }));
}
