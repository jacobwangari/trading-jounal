// The actual win-rate/expectancy math now lives server-side (backend/src/utils/analytics.js)
// so the numbers are computed once, consistently, from the source of truth in Mongo.
// This module just holds small presentation helpers used across Stats components.

export function formatPercent(rate) {
  return rate == null ? '—' : `${Math.round(rate * 100)}%`;
}

export function formatR(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}R`;
}

export function rClass(value) {
  if (value > 0) return 'pos';
  if (value < 0) return 'neg';
  return '';
}
