import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User } from '../models/User.js';
import { authConfig } from '../config/auth.js';

function signToken(userId) {
  return jwt.sign({ sub: userId.toString() }, authConfig.jwtSecret, {
    expiresIn: authConfig.jwtExpiresIn
  });
}

function sendAuthResponse(res, status, user) {
  const token = signToken(user._id);
  res
    .cookie(authConfig.cookieName, token, authConfig.cookieOptions)
    .status(status)
    .json({ user });
}

export const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = await User.create({ email, password, name });
  sendAuthResponse(res, 201, user);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  sendAuthResponse(res, 200, user);
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(authConfig.cookieName, { ...authConfig.cookieOptions, maxAge: 0 });
  res.status(204).send();
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
