import { toNum } from '../../utils/derive.js';

// Pure helpers for the entry form (no React) so the frontend->backend contract can be tested.

export const emptyForm = () => ({
  dayType: 'Trade',

  // context
  date: new Date().toISOString().slice(0, 10),
  pair: 'USOIL',
  session: 'New York open',
  htfBias: null,
  thesis: '',
  eiaDay: false, newsDay: false, lowLiquidity: false, newsNote: '',

  // narrative
  biasBasis: '', sweptLevels: [], narrativeAligned: null, flipReason: '',
  lvl_pdh: '', lvl_pdl: '', lvl_lonH: '', lvl_lonL: '', lvl_preH: '', lvl_preL: '', lvl_asiaH: '', lvl_asiaL: '',

  // the gap
  gapWindow: '9:30', gapDirection: null, gapTop: '', gapBottom: '',
  candle1Time: '', candle1High: '', candle1Low: '',
  gapStatus: null, firstReturnTime: '', invertedTime: '', referencedLater: null,

  // liquidity / zone
  levelSwept: null, sweepTime: '', judasSwingPresent: null, displacementPresent: null, structureBreakConfirmed: null,
  zoneType: null, midpointReaction: null, trigger: '',

  // trade
  tradeKind: 'FPFVG', tradeNumber: null, backedByOtherModel: false, otherModel: '',

  // execution
  direction: null, entryTime: '', exitTime: '',
  entryPrice: '', stopPrice: '', exitPrice: '', stopType: null,
  positionSize: '', spread: '', commission: '', pnlKsh: '',
  bestPrice: '', worstPrice: '', deviation: '',

  // target & exit
  targetKind: null, targetLevel: '', targetPrice: '', targetReached: null, exitReason: null,

  // review
  outcome: null, noTradeReason: null, emotion: null, setupQuality: null,
  rulesFollowed: null, ruleBreaks: [], lesson: '', notes: '',

  screenshots: []
});

const orNull = (v) => (v === '' || v === undefined ? null : v);

// Flat form state -> the nested payload shape the API/model expect.
// Derived numbers (R, gap size, entry position...) are NOT sent: the server computes them.
export function toPayload(f) {
  const noTrade = f.dayType === 'No Trade';
  return {
    date: f.date,
    pair: f.pair.trim().toUpperCase(),
    session: f.session,
    htfBias: f.htfBias,
    thesis: f.thesis,
    context: { eiaDay: f.eiaDay, newsDay: f.newsDay, lowLiquidity: f.lowLiquidity, newsNote: f.newsNote },
    narrative: {
      biasBasis: f.biasBasis,
      sweptLevels: f.sweptLevels,
      aligned: f.narrativeAligned,
      flipReason: noTrade ? '' : f.flipReason
    },
    levels: {
      pdh: toNum(f.lvl_pdh), pdl: toNum(f.lvl_pdl), lonH: toNum(f.lvl_lonH), lonL: toNum(f.lvl_lonL),
      preH: toNum(f.lvl_preH), preL: toNum(f.lvl_preL), asiaH: toNum(f.lvl_asiaH), asiaL: toNum(f.lvl_asiaL)
    },
    fpfvg: {
      window: f.gapWindow,
      direction: f.gapDirection,
      top: toNum(f.gapTop),
      bottom: toNum(f.gapBottom),
      candle1Time: orNull(f.candle1Time),
      candle1High: toNum(f.candle1High),
      candle1Low: toNum(f.candle1Low),
      status: f.gapStatus,
      firstReturnTime: orNull(f.firstReturnTime),
      invertedTime: f.gapStatus === 'Retested - inverted' ? orNull(f.invertedTime) : null,
      referencedLater: f.referencedLater
    },
    screenshots: f.screenshots,
    liquidity: {
      levelSwept: f.levelSwept,
      sweepTime: orNull(f.sweepTime),
      judasSwingPresent: f.judasSwingPresent,
      displacementPresent: f.displacementPresent,
      structureBreakConfirmed: f.structureBreakConfirmed
    },
    entryZone: { type: noTrade ? null : f.zoneType, midpointReaction: noTrade ? null : f.midpointReaction, trigger: noTrade ? '' : f.trigger },
    trade: noTrade
      ? { kind: null, numberOfDay: null, backedByOtherModel: false, otherModel: '' }
      : { kind: f.tradeKind, numberOfDay: f.tradeNumber, backedByOtherModel: f.backedByOtherModel, otherModel: f.backedByOtherModel ? f.otherModel : '' },
    execution: noTrade ? {} : {
      direction: f.direction,
      entryTime: orNull(f.entryTime),
      exitTime: orNull(f.exitTime),
      entryPrice: toNum(f.entryPrice),
      stopPrice: toNum(f.stopPrice),
      exitPrice: toNum(f.exitPrice),
      stopType: f.stopType,
      positionSize: toNum(f.positionSize),
      spread: toNum(f.spread),
      commission: toNum(f.commission),
      pnlKsh: toNum(f.pnlKsh),
      bestPrice: toNum(f.bestPrice),
      worstPrice: toNum(f.worstPrice),
      deviation: f.deviation
    },
    target: noTrade ? {} : {
      kind: f.targetKind, level: f.targetLevel, price: toNum(f.targetPrice), reached: f.targetReached
    },
    exitReason: noTrade ? null : f.exitReason,
    outcome: noTrade ? 'No Trade' : f.outcome,
    noTradeReason: noTrade ? f.noTradeReason : null,
    emotion: noTrade ? null : f.emotion,
    setupQuality: f.setupQuality ? Number(f.setupQuality) : null,
    rules: noTrade ? { followed: null, breaks: [] } : { followed: f.rulesFollowed, breaks: f.rulesFollowed === false ? f.ruleBreaks : [] },
    lesson: f.lesson,
    notes: f.notes
  };
}

