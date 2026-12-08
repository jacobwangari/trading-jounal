import PillGroup from '../Common/PillGroup.jsx';
import TriState from '../Common/TriState.jsx';
import ChipSelect from '../Common/ChipSelect.jsx';
import { EMOTIONS, NO_TRADE_REASONS, RULE_BREAKS } from '../../constants.js';

const RESULTS = [
  { value: 'Win', label: 'Win' },
  { value: 'Loss', label: 'Loss' },
  { value: 'Breakeven', label: 'Breakeven' }
];

// Outcome & review. For a no-trade day it asks WHY you stayed out instead.
export default function Section5({ num, form, setField, isNoTrade }) {
  const variant = (v) => (v === 'Win' ? 'win' : v === 'Loss' ? 'loss' : undefined);

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">{isNoTrade ? 'Why no trade?' : 'Outcome & Review'}</span>
      </div>

      {isNoTrade ? (
        <div className="field">
          <label htmlFor="noTradeReason">Reason</label>
          <select id="noTradeReason" value={form.noTradeReason || ''} onChange={(e) => setField('noTradeReason', e.target.value || null)}>
            <option value="">—</option>
            {NO_TRADE_REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
      ) : (
        <div className="field">
          <label>Outcome</label>
          <PillGroup options={RESULTS} value={form.outcome} onChange={(v) => setField('outcome', v)} variant={variant} />
        </div>
      )}

      <div className="row">
        {!isNoTrade && (
          <div className="field">
            <label htmlFor="emotion">Emotional state at entry</label>
            <select id="emotion" value={form.emotion || ''} onChange={(e) => setField('emotion', e.target.value || null)}>
              <option value="">—</option>
              {EMOTIONS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
        )}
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

      {!isNoTrade && (
        <>
          <div className="field">
            <label>Did you follow your rules?</label>
            <TriState value={form.rulesFollowed} onChange={(v) => setField('rulesFollowed', v)} yes="Followed all" no="Broke a rule" />
          </div>
          {form.rulesFollowed === false && (
            <div className="field">
              <label>Which rules?</label>
              <ChipSelect options={RULE_BREAKS} value={form.ruleBreaks} onChange={(v) => setField('ruleBreaks', v)} />
            </div>
          )}
        </>
      )}

      <div className="field">
        <label htmlFor="lesson">One-line lesson</label>
        <input id="lesson" type="text" value={form.lesson} onChange={(e) => setField('lesson', e.target.value)} placeholder="What will you do differently (or keep doing)?" />
      </div>
      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="What actually happened..." />
      </div>
    </div>
  );
}
