import PillGroup from '../Common/PillGroup.jsx';

const LEVELS = [
  'Previous day high/low', 'Previous session high/low', 'London range high/low',
  'Midnight / 8:30 open', 'ETH/RTH range', 'Equal highs/lows', 'Other'
];
const YES_NO = [{ value: 'Yes', label: 'Yes' }, { value: 'No', label: 'No' }];

// Section 2 — Liquidity & Judas Swing.
export default function Section2({ form, setField }) {
  const setBool = (key) => (v) => setField(key, v === 'Yes' ? true : v === 'No' ? false : null);
  const toYesNo = (v) => (v === true ? 'Yes' : v === false ? 'No' : null);

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">02</span>
        <span className="section-title">Liquidity &amp; Judas Swing</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="levelSwept">Level swept</label>
          <select id="levelSwept" value={form.levelSwept || ''} onChange={(e) => setField('levelSwept', e.target.value || null)}>
            <option value="">—</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sweepTime">Sweep time</label>
          <input id="sweepTime" type="time" value={form.sweepTime} onChange={(e) => setField('sweepTime', e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label>Judas swing present</label>
          <PillGroup options={YES_NO} value={toYesNo(form.judasSwingPresent)} onChange={setBool('judasSwingPresent')} />
        </div>
        <div className="field">
          <label>Displacement present</label>
          <PillGroup options={YES_NO} value={toYesNo(form.displacementPresent)} onChange={setBool('displacementPresent')} />
        </div>
        <div className="field">
          <label>Structure break confirmed</label>
          <PillGroup options={YES_NO} value={toYesNo(form.structureBreakConfirmed)} onChange={setBool('structureBreakConfirmed')} />
        </div>
      </div>
    </div>
  );
}
