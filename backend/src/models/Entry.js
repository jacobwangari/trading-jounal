import mongoose from 'mongoose';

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

const entrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // ---------- Context ----------
  date: { type: Date, required: true, index: true },
  dayOfWeek: { type: String, enum: DAYS_OF_WEEK }, // derived, see pre-validate hook
  pair: { type: String, trim: true, uppercase: true, maxlength: 20, required: true, index: true },
  session: { type: String, enum: SESSIONS, required: true },
  htfBias: { type: String, enum: ['Bullish', 'Bearish', 'Neutral', null], default: null },
  thesis: { type: String, trim: true, maxlength: 1000 },

  // ---------- Screenshots ----------
  // Multiple chart screenshots per entry, each tagged with the timeframe it
  // was taken on (e.g. HTF context on 4H, entry confirmation on 1m).
  screenshots: {
    type: [{
      timeframe: {
        type: String,
        required: true,
        enum: ['1m', '5m', '15m', '1H', '4H', 'Daily', 'Weekly', 'Other']
      },
      url: { type: String, required: true },
      caption: { type: String, trim: true, maxlength: 200, default: '' }
    }],
    default: []
  },

  // ---------- Liquidity / Judas Swing ----------
  liquidity: {
    levelSwept: { type: String, enum: [...LEVELS_SWEPT, null], default: null },
    sweepAt: { type: Date, default: null },
    judasSwingPresent: { type: Boolean, default: null },
    displacementPresent: { type: Boolean, default: null },
    structureBreakConfirmed: { type: Boolean, default: null }
  },

  // ---------- Entry zone ----------
  entryZone: {
    type: { type: String, enum: [...ZONE_TYPES, null], default: null },
    midpointReaction: { type: String, enum: [...MIDPOINT_REACTIONS, null], default: null },
    trigger: { type: String, trim: true, maxlength: 300 }
  },

  // ---------- Execution ----------
  execution: {
    direction: { type: String, enum: ['Long', 'Short', null], default: null },
    entryPrice: { type: Number, default: null },
    stopPrice: { type: Number, default: null },
    exitPrice: { type: Number, default: null },
    positionSize: { type: Number, min: 0, default: null },
    plannedRR: { type: Number, min: 0, default: null },
    riskAmount: { type: Number, default: null },   // computed
    rewardAmount: { type: Number, default: null },  // computed
    netProfit: { type: Number, default: null },     // computed
    bestPrice: { type: Number, default: null },      // highest (long) / lowest (short) price reached while open
    worstPrice: { type: Number, default: null },     // lowest (long) / highest (short) price reached while open
    mfe: { type: Number, default: null },            // computed, in R
    mae: { type: Number, default: null },            // computed, in R
    rMultiple: { type: Number, default: null },      // computed
    deviation: { type: String, trim: true, maxlength: 300 }
  },

  // ---------- Outcome & review ----------
  outcome: { type: String, enum: OUTCOMES, required: true, index: true },
  emotion: { type: String, enum: [...EMOTIONS, null], default: null },
  setupQuality: { type: Number, min: 1, max: 5, default: null },
  notes: { type: String, trim: true, maxlength: 2000 },
  tags: [{ type: String, trim: true, maxlength: 40 }]
}, { timestamps: true });

// ---------- Derived: day of week ----------
entrySchema.pre('validate', function (next) {
  if (this.date) {
    this.dayOfWeek = DAYS_OF_WEEK[(new Date(this.date).getUTCDay() + 6) % 7];
  }
  next();
});

// ---------- Derived: R multiple, risk/reward amounts (never trust client for these) ----------
entrySchema.pre('validate', function (next) {
  const exec = this.execution || {};
  const { direction, entryPrice, stopPrice, exitPrice, positionSize, bestPrice, worstPrice } = exec;

  if (direction && [entryPrice, stopPrice, exitPrice].every((v) => typeof v === 'number')) {
    const risk = Math.abs(entryPrice - stopPrice);
    if (risk > 0) {
      const reward = direction === 'Long' ? exitPrice - entryPrice : entryPrice - exitPrice;
      const size = typeof positionSize === 'number' && positionSize > 0 ? positionSize : 1;
      this.execution.rMultiple = +(reward / risk).toFixed(3);
      this.execution.riskAmount = +(risk * size).toFixed(2);
      this.execution.rewardAmount = +(reward * size).toFixed(2);
      this.execution.netProfit = this.execution.rewardAmount;

      // MFE/MAE: how far price ran in your favor / against you, in units of
      // the same risk (1R = |entry - stop|) used for rMultiple — computed
      // from bestPrice/worstPrice rather than trusted as a typed-in R value.
      if (typeof bestPrice === 'number') {
        const favorableMove = direction === 'Long' ? bestPrice - entryPrice : entryPrice - bestPrice;
        this.execution.mfe = +(favorableMove / risk).toFixed(3);
      }
      if (typeof worstPrice === 'number') {
        const adverseMove = direction === 'Long' ? worstPrice - entryPrice : entryPrice - worstPrice;
        this.execution.mae = +(adverseMove / risk).toFixed(3);
      }
    }
  }
  next();
});

// ---------- Validation: a logged trade needs a direction; "No Trade" doesn't ----------
entrySchema.pre('validate', function (next) {
  if (this.outcome !== 'No Trade' && !this.execution?.direction) {
    return next(new Error('Direction is required for logged trades (outcome != "No Trade").'));
  }
  next();
});

entrySchema.index({ user: 1, date: -1 });
entrySchema.index({ user: 1, session: 1, outcome: 1 });
entrySchema.index({ user: 1, dayOfWeek: 1, outcome: 1 });
entrySchema.index({ user: 1, 'execution.direction': 1, outcome: 1 });
entrySchema.index({ user: 1, setupQuality: 1, outcome: 1 });
entrySchema.index({ user: 1, pair: 1, outcome: 1 });

export const Entry = mongoose.model('Entry', entrySchema);
