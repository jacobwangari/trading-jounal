import { useEffect, useMemo } from 'react';
import PillGroup from '../Common/PillGroup.jsx';

const DIRECTIONS = [{ value: 'Long', label: 'Long' }, { value: 'Short', label: 'Short' }];

// Section 4 — Execution. Computes R live in the UI for feedback, but the
// server recomputes it authoritatively on save — this display value is
// never sent as-is to be trusted; the backend derives its own from raw prices.
export default function Section4({ form, setField }) {
  const rMultiple = useMemo(() => {
    const { direction, entryPrice, stopPrice, exitPrice } = form;
    const e = parseFloat(entryPrice), s = parseFloat(stopPrice), x = parseFloat(exitPrice);
    if (!direction || [e, s, x].some((v) => Number.isNaN(v))) return null;
    const risk = Math.abs(e - s);
    if (risk === 0) return null;
    const reward = direction === 'Long' ? x - e : e - x;
    return reward / risk;
  }, [form.direction, form.entryPrice, form.stopPrice, form.exitPrice]);

  useEffect(() => {
    setField('rMultipleDisplay', rMultiple);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rMultiple]);

  const risk = useMemo(() => {
    const e = parseFloat(form.entryPrice), s = parseFloat(form.stopPrice);
    if (Number.isNaN(e) || Number.isNaN(s)) return null;
    const r = Math.abs(e - s);
    return r === 0 ? null : r;
  }, [form.entryPrice, form.stopPrice]);

  const toR = (priceStr) => {
    const e = parseFloat(form.entryPrice), p = parseFloat(priceStr);
    if (!form.direction || risk === null || Number.isNaN(e) || Number.isNaN(p)) return null;
    const move = form.direction === 'Long' ? p - e : e - p;
    return move / risk;
  };
  const mfe = useMemo(() => toR(form.bestPrice), [form.direction, form.entryPrice, form.stopPrice, form.bestPrice]);
  const mae = useMemo(() => toR(form.worstPrice), [form.direction, form.entryPrice, form.stopPrice, form.worstPrice]);

  const fmtR = (v) => (v === null ? '—' : (v >= 0 ? '+' : '') + v.toFixed(2) + 'R');

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">04</span>
        <span className="section-title">Execution</span>
      </div>

      <div className="row">
        <div className="field">
          <label>Direction</label>
          <PillGroup options={DIRECTIONS} value={form.direction} onChange={(v) => setField('direction', v)} />
        </div>
        <div className="field">
          <label htmlFor="entryPrice">Entry price</label>
          <input id="entryPrice" type="number" step="any" value={form.entryPrice} onChange={(e) => setField('entryPrice', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="stopPrice">Stop price</label>
          <input id="stopPrice" type="number" step="any" value={form.stopPrice} onChange={(e) => setField('stopPrice', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="exitPrice">Exit price</label>
          <input id="exitPrice" type="number" step="any" value={form.exitPrice} onChange={(e) => setField('exitPrice', e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="positionSize">Position size</label>
          <input id="positionSize" type="number" step="any" min="0" value={form.positionSize} onChange={(e) => setField('positionSize', e.target.value)} placeholder="units / lots" />
        </div>
        <div className="field">
          <label>Calculated R</label>
          <input type="text" disabled value={fmtR(rMultiple)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="bestPrice">Best price reached</label>
          <input id="bestPrice" type="number" step="any" value={form.bestPrice} onChange={(e) => setField('bestPrice', e.target.value)} placeholder="Highest (long) / lowest (short) print while open" />
        </div>
        <div className="field">
          <label>MFE (calculated)</label>
          <input type="text" disabled value={fmtR(mfe)} />
        </div>
        <div className="field">
          <label htmlFor="worstPrice">Worst price reached</label>
          <input id="worstPrice" type="number" step="any" value={form.worstPrice} onChange={(e) => setField('worstPrice', e.target.value)} placeholder="Lowest (long) / highest (short) print while open" />
        </div>
        <div className="field">
          <label>MAE (calculated)</label>
          <input type="text" disabled value={fmtR(mae)} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="deviation">Deviation from plan (if any)</label>
        <input id="deviation" type="text" value={form.deviation} onChange={(e) => setField('deviation', e.target.value)} placeholder="Moved stop, early exit, added size..." />
      </div>
    </div>
  );
}
