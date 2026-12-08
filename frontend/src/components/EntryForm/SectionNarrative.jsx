import ChipSelect from '../Common/ChipSelect.jsx';
import TriState from '../Common/TriState.jsx';
import { SWEPT_LEVELS } from '../../constants.js';

const LEVEL_INPUTS = [
  ['pdh', 'PDH'], ['pdl', 'PDL'], ['lonH', 'London high'], ['lonL', 'London low'],
  ['preH', 'Pre-NY high'], ['preL', 'Pre-NY low'], ['asiaH', 'Asia high'], ['asiaL', 'Asia low']
];

// The "why" behind the bias. This is what lets you test, after the month, whether
// trades that matched the narrative really do better than those that didn't.
export default function SectionNarrative({ num, form, setField }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Narrative</span>
        <span className="section-sub">Why this bias?</span>
      </div>

      <div className="field">
        <label htmlFor="biasBasis">What is the bias based on?</label>
        <textarea
          id="biasBasis"
          value={form.biasBasis}
          onChange={(e) => setField('biasBasis', e.target.value)}
          placeholder="Higher-timeframe structure, what price did overnight, which side of the range took liquidity..."
        />
      </div>

      <div className="field">
        <label>Levels taken before the gap formed</label>
        <ChipSelect options={SWEPT_LEVELS} value={form.sweptLevels} onChange={(v) => setField('sweptLevels', v)} />
      </div>

      <div className="field">
        <label>Does the gap&rsquo;s direction agree with the narrative?</label>
        <TriState value={form.narrativeAligned} onChange={(v) => setField('narrativeAligned', v)} yes="Aligned" no="Not aligned" />
      </div>

      {form.tradeKind === 'IFVG' && form.dayType === 'Trade' && (
        <div className="field">
          <label htmlFor="flipReason">IFVG: what is the opposite-bias narrative? (required)</label>
          <textarea
            id="flipReason"
            value={form.flipReason}
            onChange={(e) => setField('flipReason', e.target.value)}
            placeholder="What changed since the first trade? Write it BEFORE you enter."
          />
          <p className="hint">An IFVG is only taken when there is a documented narrative for the opposite bias.</p>
        </div>
      )}

      <details className="more">
        <summary>Level prices for the day (optional, copy from the indicator)</summary>
        <div className="row" style={{ marginTop: 12 }}>
          {LEVEL_INPUTS.map(([key, label]) => (
            <div className="field" key={key}>
              <label htmlFor={`lvl-${key}`}>{label}</label>
              <input id={`lvl-${key}`} type="number" step="any" value={form[`lvl_${key}`]} onChange={(e) => setField(`lvl_${key}`, e.target.value)} />
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
