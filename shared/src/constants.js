// ---------------------------------------------------------------
// Order lifecycle. This is the CONTRACT between the three squads:
//   FOH creates orders, BOH moves them through the kitchen,
//   DashSim delivers them, RWD rewards diners when they're delivered.
// ---------------------------------------------------------------
export const ORDER_STATUS = Object.freeze({
  PENDING_PAYMENT: 'pending_payment', // created by FOH, waiting on Stripe
  PLACED: 'placed', // paid -> shows up in the kitchen's "New" column
  COOKING: 'cooking', // BOH started it -> inventory is decremented (BOH-12)
  READY: 'ready', // BOH finished it -> DashSim delivery is created (FOH-16)
  OUT_FOR_DELIVERY: 'out_for_delivery', // DashSim driver picked it up
  DELIVERED: 'delivered', // DashSim dropped it off -> passport stamp (RWD-09)
  CANCELLED: 'cancelled',
});

// Which status can move to which. Used by the kitchen API (BOH-11) and the
// order board buttons (BOH-04). If it isn't listed here, it's not allowed.
export const ORDER_FLOW = Object.freeze({
  pending_payment: ['placed', 'cancelled'],
  placed: ['cooking', 'cancelled'],
  cooking: ['ready'],
  ready: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
});

export function canTransition(from, to) {
  return (ORDER_FLOW[from] ?? []).includes(to);
}

// Label + button text for each kitchen column (BOH-02 / BOH-04)
export const KITCHEN_COLUMNS = [
  { status: 'placed', label: 'New', action: 'Start cooking', next: 'cooking' },
  { status: 'cooking', label: 'Cooking', action: 'Mark ready', next: 'ready' },
  { status: 'ready', label: 'Ready', action: 'Hand to driver', next: 'out_for_delivery' },
  { status: 'out_for_delivery', label: 'Out for delivery', action: null, next: null },
];

export const ROLES = Object.freeze({ DINER: 'diner', MANAGER: 'manager' });

export const DIETARY_TAGS = ['vegetarian', 'vegan', 'gluten-free', 'spicy', 'contains-nuts', 'dairy-free'];

// Chicago restaurant tax is 10.25%. Stored in basis points so we never do float math with money.
export const TAX_RATE_BPS = 1025;

// Squad Rewards economy
export const STARS = Object.freeze({
  FEATURED_PHOTO: 50, // RWD-11
  PER_DOLLAR_SPENT: 1, // stretch goal: earn Stars on every order
});

// The fallback location when a diner blocks geolocation (FOH-12): 31st & Halsted, Bridgeport
export const DEFAULT_LOCATION = Object.freeze({ lat: 41.838, lng: -87.646, label: 'Bridgeport' });
