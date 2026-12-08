import PillGroup from '../Common/PillGroup.jsx';
import ToggleChip from '../Common/ToggleChip.jsx';
import { SESSIONS } from '../../constants.js';

const BIAS_OPTIONS = [
  { value: 'Bullish', label: 'Bullish' },
  { value: 'Bearish', label: 'Bearish' },
  { value: 'Neutral', label: 'Neutral' }
];

// Context: what kind of day is it, and what did you expect before the open?
export default function Section1({ num, form, setField, dayOfWeek }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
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
            placeholder="e.g. USOIL"
            required
          />
          <datalist id="pair-suggestions">
            <option value="USOIL" />
            <option value="US100" />
            <option value="US30" />
            <option value="XAU/USD" />
            <option value="EUR/USD" />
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
        <label>Daily bias (your narrative)</label>
        <PillGroup options={BIAS_OPTIONS} value={form.htfBias} onChange={(v) => setField('htfBias', v)} />
      </div>

      <div className="field">
        <label htmlFor="thesis">Pre-session thesis (write before price moves)</label>
        <textarea
          id="thesis"
          value={form.thesis}
          onChange={(e) => setField('thesis', e.target.value)}
          placeholder="e.g. Price took PDL overnight; expect a bullish 9:30 gap toward LON H."
        />
      </div>

      <div className="field">
        <label>Day flags</label>
        <div className="pill-group">
          <ToggleChip label="EIA report day" value={form.eiaDay} onChange={(v) => setField('eiaDay', v)} />
          <ToggleChip label="High-impact news" value={form.newsDay} onChange={(v) => setField('newsDay', v)} />
          <ToggleChip label="Low liquidity / holiday" value={form.lowLiquidity} onChange={(v) => setField('lowLiquidity', v)} />
        </div>
      </div>
      {(form.newsDay || form.eiaDay) && (
        <div className="field">
          <label htmlFor="newsNote">News note</label>
          <input id="newsNote" type="text" value={form.newsNote} onChange={(e) => setField('newsNote', e.target.value)} placeholder="Which release, what time (NY)?" />
        </div>
      )}
    </div>
  );
}
