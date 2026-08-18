// Minimal, dependency-free validation middleware.
// Each entry in `rules` is [fieldPath, checkFn, message].
// Keeps the app from pulling in a full validation library for a small field set.

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}

export function validate(rules) {
  return (req, res, next) => {
    const errors = [];
    for (const [field, check, message] of rules) {
      const value = getPath(req.body, field);
      if (!check(value, req.body)) {
        errors.push({ field, message });
      }
    }
    if (errors.length) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    next();
  };
}

export const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
export const isEmail = (v) => typeof v === 'string' && /^\S+@\S+\.\S+$/.test(v);
export const minLength = (n) => (v) => typeof v === 'string' && v.length >= n;
export const isOneOf = (allowed) => (v) => v == null || allowed.includes(v);
export const isISODate = (v) => typeof v === 'string' && !isNaN(Date.parse(v));
