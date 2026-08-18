import PillGroup from '../Common/PillGroup.jsx';

const OUTCOMES = [
  { value: 'Win', label: 'Win' },
  { value: 'Loss', label: 'Loss' },
  { value: 'Breakeven', label: 'Breakeven' },
  { value: 'No Trade', label: 'No trade' }
];
const EMOTIONS = ['Calm', 'Confident', 'Rushed', 'FOMO', 'Revenge', 'Hesitant'];

// Section 5 — Outcome & review.
export default function Section5({ form, setField }) {
  const variant = (v) => (v === 'Win' ? 'win' : v === 'Loss' ? 'loss' : undefined);

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">05</span>
        <span className="section-title">Outcome &amp; Review</span>
      </div>

      <div className="field">
        <label>Outcome</label>
        <PillGroup options={OUTCOMES} value={form.outcome} onChange={(v) => setField('outcome', v)} variant={variant} />
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="emotion">Emotional state at entry</label>
          <select id="emotion" value={form.emotion || ''} onChange={(e) => setField('emotion', e.target.value || null)}>
            <option value="">—</option>
            {EMOTIONS.map((e) => <option key={e}>{e}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="quality">Setup quality (independent of outcome)</label>
          <select id="quality" value={form.setupQuality || ''} onChange={(e) => setField('setupQuality', e.target.value || null)}>
            <option value="">—</option>
            <option value="5">5 — Textbook</option>
            <option value="4">4 — Strong</option>
            <option value="3">3 — Acceptable</option>
            <option value="2">2 — Marginal</option>
            <option value="1">1 — Rule violation</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="What actually happened, what you'd do differently..." />
      </div>
    </div>
  );
}
