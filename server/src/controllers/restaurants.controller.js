import 'dotenv/config';
import { Restaurant } from '../models/index.js';
import { HttpError } from '../middleware/errors.js';

// ===================================================================
// THE WORKED EXAMPLE. Every other controller should follow this shape:
//   1. read validated input (req.params / req.validatedQuery / req.body)
//   2. ask the database
//   3. shape the response: { data: ... } on success, throw HttpError on failure
// ===================================================================

/** GET /api/restaurants */
export async function listRestaurants(req, res) {
  // TODO(FOH-13): support ?cuisine=BBQ&q=smoke&open=true using req.validatedQuery.
  //   Hint: build a Mongo filter object step by step, e.g. if (cuisine) filter.cuisine = cuisine
  const restaurants = await Restaurant.find().sort({ name: 1 });
  res.json({ data: restaurants.map(toPublic) });
}

/** GET /api/restaurants/:slug */
export async function getRestaurant(req, res) {
  const restaurant = await Restaurant.findOne({ slug: req.params.slug });
  if (!restaurant) throw new HttpError(404, `No restaurant called "${req.params.slug}"`);
  res.json({ data: toPublic(restaurant) });
}

// Decide exactly what the outside world sees. Computed fields (isOpen) are added here.
function toPublic(restaurant) {
  return { ...restaurant.toObject({ versionKey: false }), isOpen: restaurant.isOpenAt() };
}
