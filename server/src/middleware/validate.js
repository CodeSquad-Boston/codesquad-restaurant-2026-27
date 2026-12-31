import 'dotenv/config';
import { HttpError } from './errors.js';

/**
 * Validate req.body (or req.query / req.params) against a zod schema BEFORE any database or AI call.
 * On success the parsed (clean, typed) data replaces the original, so controllers only see safe data.
 *
 *   router.post('/', validate(createOrderSchema), createOrder)
 */
export function validate(schema, where = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[where]);
    if (!result.success) {
      throw new HttpError(400, 'Validation failed', result.error.flatten());
    }
    if (where === 'query') req.validatedQuery = result.data; // req.query is read-only in Express 5
    else req[where] = result.data;
    next();
  };
}
