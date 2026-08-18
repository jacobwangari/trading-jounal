// Section 3 — Entry zone (FVG/OB, quadrant/midpoint behavior).
export default function Section3({ form, setField }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">03</span>
        <span className="section-title">Entry Zone</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="zoneType">Zone type</label>
          <select id="zoneType" value={form.zoneType || ''} onChange={(e) => setField('zoneType', e.target.value || null)}>
            <option value="">—</option>
            <option>FVG</option>
            <option>Order Block</option>
            <option>Both</option>
            <option>None</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="midpoint">Midpoint reaction</label>
          <select id="midpoint" value={form.midpointReaction || ''} onChange={(e) => setField('midpointReaction', e.target.value || null)}>
            <option value="">—</option>
            <option>Body closed beyond midpoint</option>
            <option>Wick only</option>
            <option>No reaction at midpoint</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="trigger">Entry trigger</label>
        <input id="trigger" type="text" value={form.trigger} onChange={(e) => setField('trigger', e.target.value)} placeholder="What confirmed the entry?" />
      </div>
    </div>
  );
}
