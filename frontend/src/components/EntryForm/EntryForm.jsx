import { useMemo, useState } from 'react';
import Section1 from './Section1.jsx';
import Section2 from './Section2.jsx';
import Section3 from './Section3.jsx';
import Section4 from './Section4.jsx';
import Section5 from './Section5.jsx';
import ScreenshotUploader from './ScreenshotUploader.jsx';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const emptyForm = () => ({
  date: new Date().toISOString().slice(0, 10),
  pair: '',
  session: 'New York open',
  htfBias: null,
  thesis: '',
  screenshots: [],
  levelSwept: null,
  sweepTime: '',
  judasSwingPresent: null,
  displacementPresent: null,
  structureBreakConfirmed: null,
  zoneType: null,
  midpointReaction: null,
  trigger: '',
  direction: null,
  entryPrice: '',
  stopPrice: '',
  exitPrice: '',
  positionSize: '',
  bestPrice: '',
  worstPrice: '',
  deviation: '',
  outcome: null,
  emotion: null,
  setupQuality: null,
  notes: ''
});

// Maps the flat form state to the nested payload shape the API/model expect
// (liquidity.*, entryZone.*, execution.*) — keeps the form components simple
// while the backend schema stays organized by section.
function toPayload(form) {
  const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
  return {
    date: form.date,
    pair: form.pair.trim().toUpperCase(),
    session: form.session,
    htfBias: form.htfBias,
    thesis: form.thesis,
    screenshots: form.screenshots,
    liquidity: {
      levelSwept: form.levelSwept,
      sweepAt: form.sweepTime && form.date ? new Date(`${form.date}T${form.sweepTime}`).toISOString() : null,
      judasSwingPresent: form.judasSwingPresent,
      displacementPresent: form.displacementPresent,
      structureBreakConfirmed: form.structureBreakConfirmed
    },
    entryZone: {
      type: form.zoneType,
      midpointReaction: form.midpointReaction,
      trigger: form.trigger
    },
    execution: {
      direction: form.direction,
      entryPrice: num(form.entryPrice),
      stopPrice: num(form.stopPrice),
      exitPrice: num(form.exitPrice),
      positionSize: num(form.positionSize),
      bestPrice: num(form.bestPrice),
      worstPrice: num(form.worstPrice),
      deviation: form.deviation
    },
    outcome: form.outcome,
    emotion: form.emotion,
    setupQuality: form.setupQuality ? Number(form.setupQuality) : null,
    notes: form.notes
  };
}

export default function EntryForm({ onSaved }) {
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const dayOfWeek = useMemo(() => {
    if (!form.date) return '';
    // Parse as local noon to avoid UTC-boundary day-shift bugs on date-only strings.
    return DAYS[new Date(`${form.date}T12:00:00`).getDay()];
  }, [form.date]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!form.date) return setError('Date is required.');
    if (!form.pair.trim()) return setError('Trading pair is required.');
    if (!form.outcome) return setError('Select an outcome — including "No trade" for a watched-but-skipped day.');
    if (form.outcome !== 'No Trade' && !form.direction) return setError('Direction is required for logged trades.');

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

  return (
    <form onSubmit={handleSubmit}>
      <Section1 form={form} setField={setField} dayOfWeek={dayOfWeek} />
      <Section2 form={form} setField={setField} />
      <Section3 form={form} setField={setField} />
      <Section4 form={form} setField={setField} />

      <div className="section">
        <div className="section-head">
          <span className="section-num">06</span>
          <span className="section-title">Screenshots</span>
          <span className="section-sub">Chart captures across timeframes</span>
        </div>
        <ScreenshotUploader value={form.screenshots} onChange={(v) => setField('screenshots', v)} />
      </div>

      <Section5 form={form} setField={setField} />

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
