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
          <label htmlFor="mfe">MFE (in R)</label>
          <input id="mfe" type="number" step="any" value={form.mfe} onChange={(e) => setField('mfe', e.target.value)} placeholder="e.g. 2.1" />
        </div>
        <div className="field">
          <label htmlFor="mae">MAE (in R)</label>
          <input id="mae" type="number" step="any" value={form.mae} onChange={(e) => setField('mae', e.target.value)} placeholder="e.g. -0.4" />
        </div>
        <div className="field">
          <label>Calculated R</label>
          <input type="text" disabled value={rMultiple === null ? '—' : (rMultiple >= 0 ? '+' : '') + rMultiple.toFixed(2) + 'R'} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="deviation">Deviation from plan (if any)</label>
        <input id="deviation" type="text" value={form.deviation} onChange={(e) => setField('deviation', e.target.value)} placeholder="Moved stop, early exit, added size..." />
      </div>
    </div>
  );
}
