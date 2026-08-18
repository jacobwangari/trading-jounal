import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate, isEmail, minLength, isNonEmptyString } from '../middleware/validation.js';

const router = Router();

// Login/register are the most brute-forceable routes in the app — rate-limit
// them specifically rather than relying only on a global limiter.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again later.' }
});

router.post(
  '/register',
  authLimiter,
  validate([
    ['email', isEmail, 'Valid email required'],
    ['password', minLength(8), 'Password must be at least 8 characters'],
    ['name', isNonEmptyString, 'Name required']
  ]),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validate([
    ['email', isEmail, 'Valid email required'],
    ['password', isNonEmptyString, 'Password required']
  ]),
  authController.login
);

router.post('/logout', authController.logout);
router.get('/me', protect, authController.me);

export default router;
