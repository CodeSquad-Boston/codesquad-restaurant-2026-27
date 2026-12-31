import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from './errors.js';

/**
 * Reads "Authorization: Bearer <token>" and sets req.user = { userId, role, restaurantId, name }.
 *
 * Until PLT-05 ships login, ALLOW_DEV_USER=true makes token-less requests act as DEV_USER_EMAIL,
 * so FOH/BOH/RWD can build features that need a user in Sprint 6. Turn it off in Sprint 7.
 */
export async function attachUser(req, res, next) {
  const header = req.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { userId: payload.userId, role: payload.role, restaurantId: payload.restaurantId ?? null, name: payload.name };
    } catch {
      throw new HttpError(401, 'Your session expired. Please log in again.');
    }
    return next();
  }

  if (process.env.ALLOW_DEV_USER === 'true') {
    // Let a developer act as a manager while testing the kitchen: send header x-dev-user: ray@halsted.test
    const email = req.get('x-dev-user') || process.env.DEV_USER_EMAIL;
    const dev = await User.findOne({ email }).lean();
    if (dev) req.user = { userId: String(dev._id), role: dev.role, restaurantId: dev.restaurant ? String(dev.restaurant) : null, name: dev.name, isDevUser: true };
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) throw new HttpError(401, 'Please log in first.');
  next();
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) throw new HttpError(401, 'Please log in first.');
    if (req.user.role !== role) throw new HttpError(403, `Only a ${role} can do that.`);
    next();
  };
}

/** Sign a JWT for a user document. PLT-05 uses this in /api/auth/login and /register. */
export function signToken(user) {
  return jwt.sign(
    { userId: String(user._id), role: user.role, restaurantId: user.restaurant ? String(user.restaurant) : null, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' },
  );
}
