import PillGroup from '../Common/PillGroup.jsx';
import TriState from '../Common/TriState.jsx';
import { LEVELS_SWEPT } from '../../constants.js';

// Liquidity & Judas Swing.
export default function Section2({ num, form, setField }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Liquidity &amp; Judas Swing</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="levelSwept">Level swept</label>
          <select id="levelSwept" value={form.levelSwept || ''} onChange={(e) => setField('levelSwept', e.target.value || null)}>
            <option value="">—</option>
            {LEVELS_SWEPT.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sweepTime">Sweep time (NY)</label>
          <input id="sweepTime" type="time" value={form.sweepTime} onChange={(e) => setField('sweepTime', e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label>Judas swing present</label>
          <TriState value={form.judasSwingPresent} onChange={(v) => setField('judasSwingPresent', v)} />
        </div>
        <div className="field">
          <label>Displacement present</label>
          <TriState value={form.displacementPresent} onChange={(v) => setField('displacementPresent', v)} />
        </div>
        <div className="field">
          <label>Structure break confirmed</label>
          <TriState value={form.structureBreakConfirmed} onChange={(v) => setField('structureBreakConfirmed', v)} />
        </div>
      </div>
    </div>
  );
}
