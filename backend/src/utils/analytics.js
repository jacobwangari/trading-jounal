import { Entry } from '../models/Entry.js';

// Stats are computed in plain JS over the user's entries (a personal journal is
// at most a few thousand documents). That keeps every breakdown unit-testable
// without a database; computeStats() is a pure function of the entries array.

// Rules from the model, used only to FLAG breaches in the daily table.
export const MAX_TRADES_PER_DAY = 4;
export const MAX_LOSSES_PER_DAY = 2;
export const MAX_DAILY_LOSS_KSH = 1000;

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SESSION_ORDER = ['Asian range', 'London open', 'New York open', 'New York AM', 'London close', 'Other'];
const WINDOW_ORDER = ['2:00', '3:00', '9:30', '10:00'];
const STATUS_ORDER = ['Not retested', 'Retested - held', 'Retested - inverted'];

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isTrade = (e) => e.outcome !== 'No Trade';
const isDecided = (e) => e.outcome === 'Win' || e.outcome === 'Loss';
const rOf = (e) => (isNum(e.execution?.rMultiple) ? e.execution.rMultiple : null);
const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const rnd = (v, dp = 2) => (v === null || v === undefined ? null : +v.toFixed(dp));
const dateKey = (d) => new Date(d).toISOString().slice(0, 10);
const nums = (entries, getter) => entries.map(getter).filter(isNum);
const share = (entries, getter) => {
  const known = entries.map(getter).filter((v) => typeof v === 'boolean');
  return known.length ? known.filter(Boolean).length / known.length : null;
};
const yesNo = (v, yes, no) => (v === true ? yes : v === false ? no : null);

// Chronological order: by date, then the trade number of the day, then creation time.
function chronological(entries) {
  return [...entries].sort((a, b) => {
    const d = new Date(a.date) - new Date(b.date);
    if (d !== 0) return d;
    const na = a.trade?.numberOfDay ?? 99;
    const nb = b.trade?.numberOfDay ?? 99;
    if (na !== nb) return na - nb;
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });
}

// "Win rate by X" - one row per label. keyFn may return a label, an array of labels, or null (skip).
function groupBy(entries, keyFn, order) {
  const map = new Map();
  for (const e of entries) {
    if (!isTrade(e)) continue;
    const keys = keyFn(e);
    for (const label of Array.isArray(keys) ? keys : [keys]) {
      if (label === null || label === undefined || label === '') continue;
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(e);
    }
  }
  const rows = [...map.entries()].map(([label, list]) => {
    const decided = list.filter(isDecided);
    const wins = decided.filter((e) => e.outcome === 'Win').length;
    return {
      label,
      trades: list.length,
      n: decided.length,
      rate: decided.length ? wins / decided.length : null,
      avgR: rnd(avg(nums(list, rOf)))
    };
  });
  const rank = (l) => (order && order.includes(l) ? order.indexOf(l) : order ? order.length : 0);
  return rows.sort((a, b) => rank(a.label) - rank(b.label) || String(a.label).localeCompare(String(b.label), undefined, { numeric: true }));
}

function countBy(entries, keyFn) {
  const map = new Map();
  for (const e of entries) {
    const k = keyFn(e);
    if (k) map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}

// How often does price actually come back to the gap? One row per FPFVG window,
// counting each (day, window) gap once even if it produced two trades (FPFVG + IFVG).
function gapRetest(entries) {
  const perGap = new Map();
  for (const e of entries) {
    const w = e.fpfvg?.window;
    const s = e.fpfvg?.status;
    if (!w || !s) continue;
    perGap.set(`${dateKey(e.date)}|${w}`, { window: w, status: s, ref: e.fpfvg?.referencedLater || null }); // later entries win
  }
  const rows = new Map();
  for (const g of perGap.values()) {
    if (!rows.has(g.window)) rows.set(g.window, { window: g.window, gaps: 0, notRetested: 0, held: 0, inverted: 0, referencedYes: 0, referencedNo: 0 });
    const r = rows.get(g.window);
    r.gaps++;
    if (g.status === 'Not retested') r.notRetested++;
    else if (g.status === 'Retested - held') r.held++;
    else if (g.status === 'Retested - inverted') r.inverted++;
    if (g.ref === 'Yes') r.referencedYes++;
    if (g.ref === 'No') r.referencedNo++;
  }
  return [...rows.values()]
    .map((r) => ({ ...r, retestRate: r.gaps ? (r.held + r.inverted) / r.gaps : null }))
    .sort((a, b) => WINDOW_ORDER.indexOf(a.window) - WINDOW_ORDER.indexOf(b.window));
}

// One row per calendar day, newest first, with rule-breach flags from the model.
function dailyRows(entries, limit = 31) {
  const days = new Map();
  for (const e of chronological(entries)) {
    const key = dateKey(e.date);
    if (!days.has(key)) {
      days.set(key, { date: key, dayOfWeek: e.dayOfWeek || null, trades: 0, wins: 0, losses: 0, noTrade: 0, rs: [], pnls: [], tradedAfterLimit: false });
    }
    const d = days.get(key);
    if (!isTrade(e)) { d.noTrade++; continue; }

    // taking a trade after the day's loss limit (2 losses, or -KSh 1,000) is a breach
    const pnlSoFar = sum(d.pnls);
    if (d.losses >= MAX_LOSSES_PER_DAY || (d.pnls.length && pnlSoFar <= -MAX_DAILY_LOSS_KSH)) d.tradedAfterLimit = true;

    d.trades++;
    if (e.outcome === 'Win') d.wins++;
    if (e.outcome === 'Loss') d.losses++;
    if (isNum(rOf(e))) d.rs.push(rOf(e));
    if (isNum(e.execution?.pnlKsh)) d.pnls.push(e.execution.pnlKsh);
  }
  return [...days.values()]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit)
    .map((d) => ({
      date: d.date,
      dayOfWeek: d.dayOfWeek,
      trades: d.trades,
      wins: d.wins,
      losses: d.losses,
      noTrade: d.noTrade,
      rSum: d.rs.length ? rnd(sum(d.rs)) : null,
      pnlKsh: d.pnls.length ? rnd(sum(d.pnls), 0) : null,
      overTrades: d.trades > MAX_TRADES_PER_DAY,
      tradedAfterLimit: d.tradedAfterLimit
    }));
}

function maxConsecutiveLosses(entries) {
  let best = 0;
  let run = 0;
  for (const e of chronological(entries)) {
    if (!isTrade(e)) continue;
    if (e.outcome === 'Loss') { run++; best = Math.max(best, run); }
    else run = 0;
  }
  return best;
}

export function computeStats(entries) {
  const trades = entries.filter(isTrade);
  const decided = trades.filter(isDecided);
  const wins = decided.filter((e) => e.outcome === 'Win');
  const losses = decided.filter((e) => e.outcome === 'Loss');
  const rs = nums(trades, rOf);
  const winRs = rs.filter((r) => r > 0);
  const lossRs = rs.filter((r) => r < 0);
  const pnls = nums(trades, (e) => e.execution?.pnlKsh);

  return {
    totalEntries: entries.length,
    tradesLogged: trades.length,
    noTradeDays: entries.length - trades.length,
    wins: wins.length,
    losses: losses.length,
    breakevens: trades.filter((e) => e.outcome === 'Breakeven').length,
    winRate: decided.length ? wins.length / decided.length : null,
    avgR: rnd(avg(rs)),
    avgWinR: rnd(avg(winRs)),
    avgLossR: rnd(avg(lossRs)),
    profitFactor: lossRs.length && winRs.length ? rnd(sum(winRs) / Math.abs(sum(lossRs))) : null,
    avgPlannedRR: rnd(avg(nums(trades, (e) => e.execution?.plannedRR))),
    avgMfe: rnd(avg(nums(trades, (e) => e.execution?.mfe))),
    avgMae: rnd(avg(nums(trades, (e) => e.execution?.mae))),
    avgHoldMinutes: rnd(avg(nums(trades, (e) => e.execution?.holdMinutes)), 0),
    pctClosedBy1130: share(trades, (e) => e.execution?.closedBy1130),
    pctEntryInsideGap: share(trades, (e) => e.execution?.entryInsideGap),
    pctFollowedRules: share(trades, (e) => e.rules?.followed),
    totalPnlKsh: pnls.length ? rnd(sum(pnls), 0) : null,
    maxConsecutiveLosses: maxConsecutiveLosses(entries),

    breakdown: {
      byPair: groupBy(entries, (e) => e.pair),
      byDay: groupBy(entries, (e) => e.dayOfWeek, DAY_ORDER),
      bySession: groupBy(entries, (e) => e.session, SESSION_ORDER),
      byHtfBias: groupBy(entries, (e) => e.htfBias, ['Bullish', 'Bearish', 'Neutral']),
      byQuality: groupBy(entries, (e) => (e.setupQuality ? `${e.setupQuality} / 5` : null), ['5 / 5', '4 / 5', '3 / 5', '2 / 5', '1 / 5']),

      byWindow: groupBy(entries, (e) => e.fpfvg?.window, WINDOW_ORDER),
      byTradeKind: groupBy(entries, (e) => e.trade?.kind, ['FPFVG', 'IFVG']),
      byTradeNumber: groupBy(entries, (e) => (e.trade?.numberOfDay ? `Trade ${e.trade.numberOfDay}` : null)),
      byGapDirection: groupBy(entries, (e) => e.fpfvg?.direction, ['Bull', 'Bear']),
      byGapStatus: groupBy(entries, (e) => e.fpfvg?.status, STATUS_ORDER),
      byAligned: groupBy(entries, (e) => yesNo(e.narrative?.aligned, 'Narrative aligned', 'Not aligned')),
      bySweptLevel: groupBy(entries, (e) => e.narrative?.sweptLevels),
      byQuadrant: groupBy(entries, (e) => (e.execution?.entryQuadrant ? `Q${e.execution.entryQuadrant}` : null), ['Q1', 'Q2', 'Q3', 'Q4']),
      byInsideGap: groupBy(entries, (e) => yesNo(e.execution?.entryInsideGap, 'Inside the gap', 'Outside the gap')),
      byStopType: groupBy(entries, (e) => e.execution?.stopType),
      byTargetKind: groupBy(entries, (e) => e.target?.kind),
      byExitReason: groupBy(entries, (e) => e.exitReason),
      byOtherModel: groupBy(entries, (e) => yesNo(e.trade?.backedByOtherModel, 'Backed by another model', 'FPFVG only')),
      byEia: groupBy(entries, (e) => yesNo(e.context?.eiaDay, 'EIA day', 'Not EIA day')),
      byNews: groupBy(entries, (e) => yesNo(e.context?.newsDay, 'News day', 'No major news')),
      byEmotion: groupBy(entries, (e) => e.emotion),
      byRules: groupBy(entries, (e) => yesNo(e.rules?.followed, 'Followed the rules', 'Broke a rule'))
    },

    noTradeReasons: countBy(entries.filter((e) => !isTrade(e)), (e) => e.noTradeReason || 'No reason given'),
    ruleBreaks: countBy(entries.flatMap((e) => (e.rules?.breaks || []).map((b) => ({ b }))), (x) => x.b),
    gapRetest: gapRetest(entries),
    daily: dailyRows(entries)
  };
}

export async function getStats(userId) {
  const entries = await Entry.find({ user: userId }).sort({ date: 1, createdAt: 1 }).lean();
  return computeStats(entries);
}
