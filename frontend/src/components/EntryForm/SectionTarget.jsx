import TriState from '../Common/TriState.jsx';
import { TARGET_KINDS, EXIT_REASONS } from '../../constants.js';
import { fmt } from '../../utils/derive.js';

// Target and how the trade ended.
export default function SectionTarget({ num, form, setField, derived }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Target &amp; Exit</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="targetKind">Target type</label>
          <select id="targetKind" value={form.targetKind || ''} onChange={(e) => setField('targetKind', e.target.value || null)}>
            <option value="">—</option>
            {TARGET_KINDS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="targetLevel">Which level?</label>
          <input id="targetLevel" type="text" value={form.targetLevel} onChange={(e) => setField('targetLevel', e.target.value)} placeholder="e.g. LON L, equal highs 62.40" />
        </div>
        <div className="field">
          <label htmlFor="targetPrice">Target price</label>
          <input id="targetPrice" type="number" step="any" value={form.targetPrice} onChange={(e) => setField('targetPrice', e.target.value)} />
        </div>
        <div className="field">
          <label>Planned R:R (calc.)</label>
          <input type="text" disabled value={derived.plannedRR === null ? '—' : `${fmt(derived.plannedRR, 2)} : 1`} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label>Did price reach the target?</label>
          <TriState value={form.targetReached} onChange={(v) => setField('targetReached', v)} />
        </div>
        <div className="field">
          <label htmlFor="exitReason">How did the trade end?</label>
          <select id="exitReason" value={form.exitReason || ''} onChange={(e) => setField('exitReason', e.target.value || null)}>
            <option value="">—</option>
            {EXIT_REASONS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
