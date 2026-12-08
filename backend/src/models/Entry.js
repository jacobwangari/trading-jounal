import mongoose from 'mongoose';

// ---------------------------------------------------------------- enums (exported for routes/CSV/stats)
export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const SESSIONS = ['Asian range', 'London open', 'New York open', 'New York AM', 'London close', 'Other'];
export const OUTCOMES = ['Win', 'Loss', 'Breakeven', 'No Trade'];
export const EMOTIONS = ['Calm', 'Confident', 'Rushed', 'FOMO', 'Revenge', 'Hesitant'];
export const LEVELS_SWEPT = [
  'Previous day high/low',
  'Previous session high/low',
  'London range high/low',
  'Midnight / 8:30 open',
  'ETH/RTH range',
  'Equal highs/lows',
  'Other'
];
export const ZONE_TYPES = ['FVG', 'Order Block', 'Both', 'None'];
export const MIDPOINT_REACTIONS = ['Body closed beyond midpoint', 'Wick only', 'No reaction at midpoint'];

// --- added for the FPFVG / IFVG model
export const FPFVG_WINDOWS = ['2:00', '3:00', '9:30', '10:00'];
export const GAP_DIRECTIONS = ['Bull', 'Bear'];
export const GAP_STATUSES = ['Not retested', 'Retested - held', 'Retested - inverted'];
export const REFERENCED_LATER = ['Yes', 'No', 'Unknown'];
export const TRADE_KINDS = ['FPFVG', 'IFVG'];
export const STOP_TYPES = ['Beyond gap candle', 'Swing high/low', 'Other'];
export const TARGET_KINDS = [
  'Relative equal highs/lows',
  'Session high/low',
  'Previous day high/low',
  'Fixed KSh amount',
  'Other'
];
export const EXIT_REASONS = ['Target hit', 'Stopped out', 'Manual close', 'Time exit (11:30)', 'Breakeven', 'Other'];
export const NO_TRADE_REASONS = [
  'No FPFVG formed',
  'Price never returned to the gap',
  'No narrative / no bias',
  'Gap inverted, no opposite narrative',
  'Daily loss limit reached',
  'Stop too wide for risk cap',
  'News / EIA day',
  'Outside time window',
  'Other'
];
export const SWEPT_LEVELS = [
  'PDH', 'PDL', 'LON H', 'LON L', 'PRE-NY H', 'PRE-NY L',
  'Asia H', 'Asia L', 'Equal highs', 'Equal lows', 'Prev day Lunch H/L', 'Prev day PM H/L'
];
export const RULE_BREAKS = [
  'Entered outside the gap',
  'Moved stop',
  'Risk over cap',
  'Traded after daily loss limit',
  'Held past 11:30',
  'Traded without narrative',
  'Revenge trade',
  'Other'
];
export const SCREENSHOT_STAGES = ['Setup', 'Entry', 'Exit', 'Other'];
export const SCREENSHOT_TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', 'Daily', 'Weekly', 'Other'];

// ---------------------------------------------------------------- small schema helpers
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const enumField = (values) => ({ type: String, enum: [...values, null], default: null });
const timeField = () => ({ type: String, match: [HHMM, 'Time must be HH:MM (24h, New York time)'], default: null });
const numField = () => ({ type: Number, default: null });
const triBool = () => ({ type: Boolean, default: null });

const toMinutes = (hhmm) => {
  if (typeof hhmm !== 'string' || !HHMM.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (v, dp) => +v.toFixed(dp);
const CUTOFF_MINUTES = 11 * 60 + 30; // all positions must be closed by 11:30 NY

const entrySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // ---------- Context ----------
  date: { type: Date, required: true, index: true },
  dayOfWeek: { type: String, enum: DAYS_OF_WEEK }, // derived, see pre-validate hook
  pair: { type: String, trim: true, uppercase: true, maxlength: 20, required: true, index: true },
  session: { type: String, enum: SESSIONS, required: true },
  htfBias: { type: String, enum: ['Bullish', 'Bearish', 'Neutral', null], default: null }, // daily bias
  thesis: { type: String, trim: true, maxlength: 1000 },
  context: {
    eiaDay: { type: Boolean, default: false },       // weekly oil inventory report day
    newsDay: { type: Boolean, default: false },      // other high-impact news
    lowLiquidity: { type: Boolean, default: false }, // holiday / thin market
    newsNote: { type: String, trim: true, maxlength: 200 }
  },

  // ---------- Narrative (the "why" behind the daily bias) ----------
  narrative: {
    biasBasis: { type: String, trim: true, maxlength: 500 },
    sweptLevels: { type: [{ type: String, enum: SWEPT_LEVELS }], default: [] },
    aligned: triBool(),                               // does the gap direction agree with the bias?
    flipReason: { type: String, trim: true, maxlength: 500 } // required for IFVG trades
  },

  // Optional: the day's level prices, copied from the indicator
  levels: {
    pdh: numField(), pdl: numField(),
    lonH: numField(), lonL: numField(),
    preH: numField(), preL: numField(),
    asiaH: numField(), asiaL: numField()
  },

  // ---------- The FPFVG itself ----------
  fpfvg: {
    window: enumField(FPFVG_WINDOWS),
    direction: enumField(GAP_DIRECTIONS),
    top: numField(),
    bottom: numField(),
    mid: numField(),            // computed
    size: numField(),           // computed
    candle1Time: timeField(),
    candle1High: numField(),
    candle1Low: numField(),
    candle1Range: numField(),   // computed
    status: enumField(GAP_STATUSES),
    firstReturnTime: timeField(),
    invertedTime: timeField(),
    referencedLater: enumField(REFERENCED_LATER) // did price keep using the gap later in the day?
  },

  // ---------- Screenshots ----------
  screenshots: {
    type: [{
      timeframe: { type: String, required: true, enum: SCREENSHOT_TIMEFRAMES },
      stage: { type: String, enum: SCREENSHOT_STAGES, default: 'Setup' },
      url: { type: String, required: true },
      caption: { type: String, trim: true, maxlength: 200, default: '' }
    }],
    default: []
  },

  // ---------- Liquidity / Judas Swing ----------
  liquidity: {
    levelSwept: { type: String, enum: [...LEVELS_SWEPT, null], default: null },
    sweepAt: { type: Date, default: null },     // legacy (kept so old entries still load)
    sweepTime: timeField(),                       // HH:MM New York time
    judasSwingPresent: triBool(),
    displacementPresent: triBool(),
    structureBreakConfirmed: triBool()
  },

  // ---------- Entry zone ----------
  entryZone: {
    type: { type: String, enum: [...ZONE_TYPES, null], default: null },
    midpointReaction: { type: String, enum: [...MIDPOINT_REACTIONS, null], default: null },
    trigger: { type: String, trim: true, maxlength: 300 }
  },

  // ---------- Which kind of trade this is ----------
  trade: {
    kind: enumField(TRADE_KINDS),
    numberOfDay: { type: Number, min: 1, max: 4, default: null },
    backedByOtherModel: { type: Boolean, default: false },
    otherModel: { type: String, trim: true, maxlength: 100 }
  },

  // ---------- Execution ----------
  execution: {
    direction: { type: String, enum: ['Long', 'Short', null], default: null },
    entryTime: timeField(),
    exitTime: timeField(),
    entryPrice: numField(),
    stopPrice: numField(),
    exitPrice: numField(),
    stopType: enumField(STOP_TYPES),
    positionSize: { type: Number, min: 0, default: null }, // lots
    spread: numField(),
    commission: numField(),
    pnlKsh: numField(),          // actual result from the broker, in KSh (manual)
    bestPrice: numField(),
    worstPrice: numField(),
    deviation: { type: String, trim: true, maxlength: 300 },

    // computed on the server - never trusted from the client
    plannedRR: numField(),
    riskAmount: numField(),
    rewardAmount: numField(),
    netProfit: numField(),
    mfe: numField(),
    mae: numField(),
    rMultiple: numField(),
    stopDistance: numField(),
    entryPositionPct: numField(), // 0 = bottom edge of the gap, 100 = top edge
    entryQuadrant: { type: Number, min: 1, max: 4, default: null }, // 1 = lowest quarter of the gap
    entryInsideGap: triBool(),
    holdMinutes: { type: Number, default: null },
    closedBy1130: triBool()
  },

  // ---------- Target ----------
  target: {
    kind: enumField(TARGET_KINDS),
    level: { type: String, trim: true, maxlength: 60 }, // e.g. "LON L", "equal lows 62.10"
    price: numField(),
    reached: triBool()
  },
  exitReason: enumField(EXIT_REASONS),

  // ---------- Outcome & review ----------
  outcome: { type: String, enum: OUTCOMES, required: true, index: true },
  noTradeReason: enumField(NO_TRADE_REASONS),
  emotion: { type: String, enum: [...EMOTIONS, null], default: null },
  setupQuality: { type: Number, min: 1, max: 5, default: null },
  rules: {
    followed: triBool(),
    breaks: { type: [{ type: String, enum: RULE_BREAKS }], default: [] }
  },
  lesson: { type: String, trim: true, maxlength: 500 },
  notes: { type: String, trim: true, maxlength: 2000 },
  tags: [{ type: String, trim: true, maxlength: 40 }]
}, { timestamps: true });

// ---------------------------------------------------------------- derived fields
// Everything below is computed here, from the raw numbers - the client's own
// previews are for display only and are never trusted.
entrySchema.pre('validate', function (next) {
  if (this.date) {
    this.dayOfWeek = DAYS_OF_WEEK[(new Date(this.date).getUTCDay() + 6) % 7];
  }

  // ----- gap geometry
  const g = this.fpfvg;
  if (isNum(g.top) && isNum(g.bottom)) {
    if (g.top <= g.bottom) return next(new Error('FPFVG top must be above FPFVG bottom.'));
    g.mid = round((g.top + g.bottom) / 2, 5);
    g.size = round(g.top - g.bottom, 5);
  } else {
    g.mid = null;
    g.size = null;
  }
  if (isNum(g.candle1High) && isNum(g.candle1Low)) {
    if (g.candle1High < g.candle1Low) return next(new Error('Candle 1 high must not be below candle 1 low.'));
    g.candle1Range = round(g.candle1High - g.candle1Low, 5);
  } else {
    g.candle1Range = null;
  }

  // ----- execution
  const ex = this.execution;
  const { direction, entryPrice, stopPrice, exitPrice, positionSize, bestPrice, worstPrice } = ex;
  const risk = isNum(entryPrice) && isNum(stopPrice) ? Math.abs(entryPrice - stopPrice) : null;

  ex.stopDistance = risk !== null ? round(risk, 5) : null;

  // where inside the gap did we get filled?
  if (isNum(entryPrice) && isNum(g.size) && g.size > 0) {
    const pct = ((entryPrice - g.bottom) / g.size) * 100;
    ex.entryPositionPct = round(pct, 1);
    ex.entryInsideGap = pct >= 0 && pct <= 100;
    ex.entryQuadrant = ex.entryInsideGap ? Math.min(4, Math.floor(pct / 25) + 1) : null;
  } else {
    ex.entryPositionPct = null;
    ex.entryInsideGap = null;
    ex.entryQuadrant = null;
  }

  // time in trade, and the 11:30 rule
  const entryMin = toMinutes(ex.entryTime);
  const exitMin = toMinutes(ex.exitTime);
  ex.holdMinutes = entryMin !== null && exitMin !== null && exitMin >= entryMin ? exitMin - entryMin : null;
  ex.closedBy1130 = exitMin !== null ? exitMin <= CUTOFF_MINUTES : null;

  // R multiple, risk/reward amounts, MFE/MAE (same 1R = |entry - stop| everywhere)
  ex.rMultiple = ex.riskAmount = ex.rewardAmount = ex.netProfit = ex.mfe = ex.mae = null;
  if (direction && isNum(exitPrice) && risk !== null && risk > 0) {
    const reward = direction === 'Long' ? exitPrice - entryPrice : entryPrice - exitPrice;
    const size = isNum(positionSize) && positionSize > 0 ? positionSize : 1;
    ex.rMultiple = round(reward / risk, 3);
    ex.riskAmount = round(risk * size, 2);
    ex.rewardAmount = round(reward * size, 2);
    ex.netProfit = ex.rewardAmount;
  }
  if (direction && risk !== null && risk > 0) {
    if (isNum(bestPrice)) {
      ex.mfe = round((direction === 'Long' ? bestPrice - entryPrice : entryPrice - bestPrice) / risk, 3);
    }
    if (isNum(worstPrice)) {
      ex.mae = round((direction === 'Long' ? worstPrice - entryPrice : entryPrice - worstPrice) / risk, 3);
    }
  }

  // planned R:R from the target price (must sit on the profit side of the entry)
  ex.plannedRR = null;
  if (direction && risk !== null && risk > 0 && isNum(this.target.price)) {
    const planned = direction === 'Long' ? this.target.price - entryPrice : entryPrice - this.target.price;
    if (planned > 0) ex.plannedRR = round(planned / risk, 2);
  }

  next();
});

// ---------------------------------------------------------------- model rules
entrySchema.pre('validate', function (next) {
  if (this.outcome === 'No Trade') return next();

  if (!this.execution.direction) {
    return next(new Error('Direction is required for logged trades (outcome != "No Trade").'));
  }
  // IFVG = the original bias was wrong, so there must be a documented opposite narrative.
  if (this.trade.kind === 'IFVG' && !(this.narrative.flipReason || '').trim()) {
    return next(new Error('IFVG trades need the opposite-bias narrative written down (flip reason).'));
  }
  next();
});

entrySchema.index({ user: 1, date: -1 });
entrySchema.index({ user: 1, session: 1, outcome: 1 });
entrySchema.index({ user: 1, dayOfWeek: 1, outcome: 1 });
entrySchema.index({ user: 1, 'execution.direction': 1, outcome: 1 });
entrySchema.index({ user: 1, setupQuality: 1, outcome: 1 });
entrySchema.index({ user: 1, pair: 1, outcome: 1 });
entrySchema.index({ user: 1, 'fpfvg.window': 1, outcome: 1 });
entrySchema.index({ user: 1, 'trade.kind': 1, outcome: 1 });

export const Entry = mongoose.model('Entry', entrySchema);
