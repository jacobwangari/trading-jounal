import { ZONE_TYPES, MIDPOINT_REACTIONS } from '../../constants.js';

// Entry zone (FVG/OB, midpoint behavior).
export default function Section3({ num, form, setField }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">Entry Zone</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="zoneType">Zone type</label>
          <select id="zoneType" value={form.zoneType || ''} onChange={(e) => setField('zoneType', e.target.value || null)}>
            <option value="">—</option>
            {ZONE_TYPES.map((z) => <option key={z}>{z}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="midpoint">Midpoint reaction</label>
          <select id="midpoint" value={form.midpointReaction || ''} onChange={(e) => setField('midpointReaction', e.target.value || null)}>
            <option value="">—</option>
            {MIDPOINT_REACTIONS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="trigger">Entry trigger</label>
        <input id="trigger" type="text" value={form.trigger} onChange={(e) => setField('trigger', e.target.value)} placeholder="What made you click? (your rule: any price inside the gap)" />
      </div>
    </div>
  );
}
