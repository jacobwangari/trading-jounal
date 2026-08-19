import PillGroup from '../Common/PillGroup.jsx';

const SESSIONS = ['Asian range', 'London open', 'New York open', 'New York AM', 'London close', 'Other'];
const BIAS_OPTIONS = [
  { value: 'Bullish', label: 'Bullish' },
  { value: 'Bearish', label: 'Bearish' },
  { value: 'Neutral', label: 'Neutral' }
];

// Section 1 — Context. Recorded before the session starts.
export default function Section1({ form, setField, dayOfWeek }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">01</span>
        <span className="section-title">Context</span>
        <span className="section-sub">Recorded before the session</span>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} required />
        </div>
        <div className="field">
          <label>Day of week</label>
          <input type="text" value={dayOfWeek} disabled placeholder="—" />
        </div>
        <div className="field">
          <label htmlFor="pair">Trading pair</label>
          <input
            id="pair"
            type="text"
            list="pair-suggestions"
            value={form.pair}
            onChange={(e) => setField('pair', e.target.value.toUpperCase())}
            placeholder="e.g. US100, EUR/USD"
            required
          />
          <datalist id="pair-suggestions">
            <option value="US100" />
            <option value="US30" />
            <option value="SPX500" />
            <option value="EUR/USD" />
            <option value="GBP/USD" />
            <option value="XAU/USD" />
          </datalist>
        </div>
        <div className="field">
          <label htmlFor="session">Session / killzone</label>
          <select id="session" value={form.session} onChange={(e) => setField('session', e.target.value)}>
            {SESSIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Higher-timeframe bias</label>
        <PillGroup options={BIAS_OPTIONS} value={form.htfBias} onChange={(v) => setField('htfBias', v)} />
      </div>

      <div className="field">
        <label htmlFor="thesis">Pre-session thesis (write before price moves)</label>
        <textarea
          id="thesis"
          value={form.thesis}
          onChange={(e) => setField('thesis', e.target.value)}
          placeholder="e.g. If PDH sweeps, expect reversal toward London range low."
        />
      </div>
    </div>
  );
}
