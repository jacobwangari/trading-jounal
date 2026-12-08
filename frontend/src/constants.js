// Option lists shared by the form, the log filters and the detail page.
// Keep in sync with the enums in backend/src/models/Entry.js.

export const SESSIONS = ['Asian range', 'London open', 'New York open', 'New York AM', 'London close', 'Other'];
export const OUTCOMES = ['Win', 'Loss', 'Breakeven', 'No Trade'];
export const EMOTIONS = ['Calm', 'Confident', 'Rushed', 'FOMO', 'Revenge', 'Hesitant'];
export const LEVELS_SWEPT = [
  'Previous day high/low', 'Previous session high/low', 'London range high/low',
  'Midnight / 8:30 open', 'ETH/RTH range', 'Equal highs/lows', 'Other'
];
export const ZONE_TYPES = ['FVG', 'Order Block', 'Both', 'None'];
export const MIDPOINT_REACTIONS = ['Body closed beyond midpoint', 'Wick only', 'No reaction at midpoint'];

export const FPFVG_WINDOWS = ['2:00', '3:00', '9:30', '10:00'];
export const GAP_DIRECTIONS = ['Bull', 'Bear'];
export const GAP_STATUSES = ['Not retested', 'Retested - held', 'Retested - inverted'];
export const REFERENCED_LATER = ['Yes', 'No', 'Unknown'];
export const TRADE_KINDS = ['FPFVG', 'IFVG'];
export const STOP_TYPES = ['Beyond gap candle', 'Swing high/low', 'Other'];
export const TARGET_KINDS = [
  'Relative equal highs/lows', 'Session high/low', 'Previous day high/low', 'Fixed KSh amount', 'Other'
];
export const EXIT_REASONS = ['Target hit', 'Stopped out', 'Manual close', 'Time exit (11:30)', 'Breakeven', 'Other'];
export const NO_TRADE_REASONS = [
  'No FPFVG formed', 'Price never returned to the gap', 'No narrative / no bias',
  'Gap inverted, no opposite narrative', 'Daily loss limit reached', 'Stop too wide for risk cap',
  'News / EIA day', 'Outside time window', 'Other'
];
export const SWEPT_LEVELS = [
  'PDH', 'PDL', 'LON H', 'LON L', 'PRE-NY H', 'PRE-NY L',
  'Asia H', 'Asia L', 'Equal highs', 'Equal lows', 'Prev day Lunch H/L', 'Prev day PM H/L'
];
export const RULE_BREAKS = [
  'Entered outside the gap', 'Moved stop', 'Risk over cap', 'Traded after daily loss limit',
  'Held past 11:30', 'Traded without narrative', 'Revenge trade', 'Other'
];
export const SCREENSHOT_STAGES = ['Setup', 'Entry', 'Exit', 'Other'];
export const SCREENSHOT_TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', 'Daily', 'Weekly', 'Other'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
