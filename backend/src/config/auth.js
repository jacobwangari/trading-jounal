// Central place for auth-related config so it isn't scattered across
// controllers/middleware. Fails fast if required secrets are missing.

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const authConfig = {
  get jwtSecret() {
    return required('JWT_SECRET');
  },
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: 'tj_token',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days, keep in sync with jwtExpiresIn
  }
};
