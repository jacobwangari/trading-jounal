import PillGroup from '../Common/PillGroup.jsx';
import { STOP_TYPES } from '../../constants.js';
import { fmt, fmtR } from '../../utils/derive.js';

const DIRECTIONS = [{ value: 'Long', label: 'Long' }, { value: 'Short', label: 'Short' }];

function gapPosition(d) {
  if (d.entryPositionPct === null) return '—';
  if (!d.entryInsideGap) return `${fmt(d.entryPositionPct, 0)}% - OUTSIDE the gap`;
  return `${fmt(d.entryPositionPct, 0)}% from bottom (Q${d.entryQuadrant})`;
}

// Execution. Every "calculated" box is a live preview; the server recomputes
// them from the raw prices when you save and never trusts these values.
export default function Section4({ num, form, setField, derived }) {
  const text = (id, label, props = {}) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={form[id]} onChange={(e) => setField(id, e.target.value)} {...props} />
    </div>
  );

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Execution</span>
        <span className="section-sub">Times are New York time</span>
      </div>

      <div className="row">
        <div className="field">
          <label>Direction</label>
          <PillGroup options={DIRECTIONS} value={form.direction} onChange={(v) => setField('direction', v)} />
        </div>
        {text('entryTime', 'Entry time', { type: 'time' })}
        {text('exitTime', 'Exit time', { type: 'time' })}
      </div>

      <div className="row">
        {text('entryPrice', 'Entry price', { type: 'number', step: 'any' })}
        {text('stopPrice', 'Stop price', { type: 'number', step: 'any' })}
        {text('exitPrice', 'Exit price', { type: 'number', step: 'any' })}
        <div className="field">
          <label htmlFor="stopType">Stop placed</label>
          <select id="stopType" value={form.stopType || ''} onChange={(e) => setField('stopType', e.target.value || null)}>
            <option value="">—</option>
            {STOP_TYPES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="row">
        {text('positionSize', 'Lot size', { type: 'number', step: 'any', min: '0' })}
        {text('spread', 'Spread at entry', { type: 'number', step: 'any' })}
        {text('commission', 'Commission', { type: 'number', step: 'any' })}
        {text('pnlKsh', 'Actual P&L (KSh)', { type: 'number', step: 'any', placeholder: 'from the broker' })}
      </div>

      <div className="row">
        {text('bestPrice', 'Best price reached', { type: 'number', step: 'any', placeholder: 'highest (long) / lowest (short) while open' })}
        {text('worstPrice', 'Worst price reached', { type: 'number', step: 'any', placeholder: 'lowest (long) / highest (short) while open' })}
      </div>

      <div className="row">
        <div className="field"><label>R multiple (calc.)</label><input type="text" disabled value={fmtR(derived.rMultiple)} /></div>
        <div className="field"><label>MFE (calc.)</label><input type="text" disabled value={fmtR(derived.mfe)} /></div>
        <div className="field"><label>MAE (calc.)</label><input type="text" disabled value={fmtR(derived.mae)} /></div>
        <div className="field"><label>Stop distance (calc.)</label><input type="text" disabled value={fmt(derived.stopDistance, 3)} /></div>
      </div>

      <div className="row">
        <div className="field"><label>Entry position in the gap (calc.)</label><input type="text" disabled value={gapPosition(derived)} className={derived.entryInsideGap === false ? 'warn' : ''} /></div>
        <div className="field"><label>Time in trade (calc.)</label><input type="text" disabled value={derived.holdMinutes === null ? '—' : `${derived.holdMinutes} min`} /></div>
        <div className="field">
          <label>Closed by 11:30 (calc.)</label>
          <input type="text" disabled value={derived.closedBy1130 === null ? '—' : derived.closedBy1130 ? 'Yes' : 'No - after 11:30'} className={derived.closedBy1130 === false ? 'warn' : ''} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="deviation">Deviation from plan (if any)</label>
        <input id="deviation" type="text" value={form.deviation} onChange={(e) => setField('deviation', e.target.value)} placeholder="Moved stop, early exit, added size..." />
      </div>
    </div>
  );
}
