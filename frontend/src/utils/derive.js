// Live PREVIEW of the numbers the server computes on save (R multiple, gap size,
// where in the gap you entered, hold time...). Display only: the backend
// recalculates every one of these from the raw inputs and never trusts these.

export const toNum = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const toMinutes = (hhmm) => {
  if (typeof hhmm !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function derive(f) {
  const entry = toNum(f.entryPrice), stop = toNum(f.stopPrice), exit = toNum(f.exitPrice);
  const best = toNum(f.bestPrice), worst = toNum(f.worstPrice);
  const top = toNum(f.gapTop), bottom = toNum(f.gapBottom);
  const c1h = toNum(f.candle1High), c1l = toNum(f.candle1Low);
  const tp = toNum(f.targetPrice);
  const dir = f.direction;

  const out = {
    gapSize: null, gapMid: null, candle1Range: null, stopDistance: null,
    entryPositionPct: null, entryQuadrant: null, entryInsideGap: null,
    rMultiple: null, mfe: null, mae: null, plannedRR: null, holdMinutes: null, closedBy1130: null
  };

  if (top !== null && bottom !== null && top > bottom) {
    out.gapSize = top - bottom;
    out.gapMid = (top + bottom) / 2;
  }
  if (c1h !== null && c1l !== null && c1h >= c1l) out.candle1Range = c1h - c1l;

  const risk = entry !== null && stop !== null ? Math.abs(entry - stop) : null;
  out.stopDistance = risk;

  if (entry !== null && out.gapSize) {
    const pct = ((entry - bottom) / out.gapSize) * 100;
    out.entryPositionPct = pct;
    out.entryInsideGap = pct >= 0 && pct <= 100;
    out.entryQuadrant = out.entryInsideGap ? Math.min(4, Math.floor(pct / 25) + 1) : null;
  }

  if (dir && risk && risk > 0) {
    if (exit !== null) out.rMultiple = (dir === 'Long' ? exit - entry : entry - exit) / risk;
    if (best !== null) out.mfe = (dir === 'Long' ? best - entry : entry - best) / risk;
    if (worst !== null) out.mae = (dir === 'Long' ? worst - entry : entry - worst) / risk;
    if (tp !== null) {
      const planned = dir === 'Long' ? tp - entry : entry - tp;
      if (planned > 0) out.plannedRR = planned / risk;
    }
  }

  const em = toMinutes(f.entryTime), xm = toMinutes(f.exitTime);
  if (em !== null && xm !== null && xm >= em) out.holdMinutes = xm - em;
  if (xm !== null) out.closedBy1130 = xm <= 11 * 60 + 30;

  return out;
}

export const fmt = (v, dp = 2) => (v === null || v === undefined || Number.isNaN(v) ? '—' : Number(v).toFixed(dp));
export const fmtR = (v) => (v === null || v === undefined || Number.isNaN(v) ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}R`);
