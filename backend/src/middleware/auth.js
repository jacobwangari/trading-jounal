import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Reads the token from the httpOnly cookie (falls back to Authorization header
// for non-browser clients), verifies it, and attaches req.user.
export const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.[authConfig.cookieName];

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, authConfig.jwtSecret);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'User no longer exists.' });
  }

  req.user = user;
  next();
});
