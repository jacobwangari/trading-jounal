import { useMemo, useState } from 'react';
import PillGroup from '../Common/PillGroup.jsx';
import Section1 from './Section1.jsx';
import SectionNarrative from './SectionNarrative.jsx';
import SectionGap from './SectionGap.jsx';
import Section2 from './Section2.jsx';
import Section3 from './Section3.jsx';
import SectionTrade from './SectionTrade.jsx';
import Section4 from './Section4.jsx';
import SectionTarget from './SectionTarget.jsx';
import Section5 from './Section5.jsx';
import ScreenshotUploader from './ScreenshotUploader.jsx';
import { derive, toNum } from '../../utils/derive.js';
import { emptyForm, toPayload } from './entryPayload.js';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_TYPES = [
  { value: 'Trade', label: 'I took a trade' },
  { value: 'No Trade', label: 'No-trade day' }
];

export default function EntryForm({ onSaved }) {
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const derived = useMemo(() => derive(form), [form]);
  const isNoTrade = form.dayType === 'No Trade';

  const dayOfWeek = useMemo(() => {
    if (!form.date) return '';
    // Parse as local noon to avoid UTC-boundary day-shift bugs on date-only strings.
    return WEEKDAYS[new Date(`${form.date}T12:00:00`).getDay()];
  }, [form.date]);

  function validate() {
    if (!form.date) return 'Date is required.';
    if (!form.pair.trim()) return 'Trading pair is required.';
    const top = toNum(form.gapTop), bottom = toNum(form.gapBottom);
    if (top !== null && bottom !== null && top <= bottom) return 'Gap top must be above gap bottom.';
    if (isNoTrade) {
      if (!form.noTradeReason) return 'Pick the reason you stayed out - this is the data that shows how often gaps never get retested.';
      return null;
    }
    if (!form.outcome) return 'Select an outcome (Win / Loss / Breakeven).';
    if (!form.direction) return 'Direction is required for a logged trade.';
    if (form.tradeKind === 'IFVG' && !form.flipReason.trim()) return 'An IFVG trade needs the opposite-bias narrative written down (flip reason).';
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const problem = validate();
    if (problem) return setError(problem);

    setSaving(true);
    try {
      await onSaved(toPayload(form));
      setForm(emptyForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  let n = 0;
  const next = () => String(++n).padStart(2, '0');

  return (
    <form onSubmit={handleSubmit}>
      <div className="section" style={{ paddingBottom: 6 }}>
        <label>What kind of entry is this?</label>
        <PillGroup options={DAY_TYPES} value={form.dayType} onChange={(v) => setField('dayType', v || 'Trade')} />
        <p className="hint" style={{ marginBottom: 8 }}>
          Log no-trade days too: how often price never returns to the gap is part of your model&rsquo;s numbers.
        </p>
      </div>

      <Section1 num={next()} form={form} setField={setField} dayOfWeek={dayOfWeek} />
      <SectionNarrative num={next()} form={form} setField={setField} />
      <SectionGap num={next()} form={form} setField={setField} derived={derived} />
      <Section2 num={next()} form={form} setField={setField} />

      {!isNoTrade && (
        <>
          <Section3 num={next()} form={form} setField={setField} />
          <SectionTrade num={next()} form={form} setField={setField} />
          <Section4 num={next()} form={form} setField={setField} derived={derived} />
          <SectionTarget num={next()} form={form} setField={setField} derived={derived} />
        </>
      )}

      <div className="section">
        <div className="section-head">
          <span className="section-num">{next()}</span>
          <span className="section-title">Screenshots</span>
          <span className="section-sub">Setup, entry and exit, across timeframes</span>
        </div>
        <ScreenshotUploader value={form.screenshots} onChange={(v) => setField('screenshots', v)} />
      </div>

      <Section5 num={next()} form={form} setField={setField} isNoTrade={isNoTrade} />

      {error && <p className="auth-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn-ghost" onClick={() => setForm(emptyForm())} disabled={saving}>
          Clear form
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save entry'}
        </button>
      </div>
    </form>
  );
}
