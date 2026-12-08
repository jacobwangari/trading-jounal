import PillGroup from '../Common/PillGroup.jsx';
import ToggleChip from '../Common/ToggleChip.jsx';

const KINDS = [{ value: 'FPFVG', label: 'FPFVG trade' }, { value: 'IFVG', label: 'IFVG trade (gap inverted)' }];
const NUMBERS = [1, 2, 3, 4].map((n) => ({ value: n, label: `Trade ${n}` }));

// Which trade of the day is this, and is it the plain model or backed by something else?
export default function SectionTrade({ num, form, setField }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Trade</span>
        <span className="section-sub">Max 4 a day: 2 per window</span>
      </div>

      <div className="row">
        <div className="field">
          <label>Type</label>
          <PillGroup options={KINDS} value={form.tradeKind} onChange={(v) => setField('tradeKind', v)} />
        </div>
        <div className="field">
          <label>Trade of the day</label>
          <PillGroup options={NUMBERS} value={form.tradeNumber} onChange={(v) => setField('tradeNumber', v)} />
        </div>
      </div>

      <div className="field">
        <label>Backing</label>
        <div className="pill-group">
          <ToggleChip label="Backed by another model" value={form.backedByOtherModel} onChange={(v) => setField('backedByOtherModel', v)} />
        </div>
      </div>
      {form.backedByOtherModel && (
        <div className="field">
          <label htmlFor="otherModel">Which model?</label>
          <input id="otherModel" type="text" value={form.otherModel} onChange={(e) => setField('otherModel', e.target.value)} placeholder="Tag it so these trades can be compared with FPFVG-only trades" />
        </div>
      )}
    </div>
  );
}
