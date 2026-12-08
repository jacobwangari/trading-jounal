import PillGroup from '../Common/PillGroup.jsx';
import { FPFVG_WINDOWS, GAP_STATUSES, REFERENCED_LATER } from '../../constants.js';
import { fmt } from '../../utils/derive.js';

const dir = [{ value: 'Bull', label: 'Bullish gap' }, { value: 'Bear', label: 'Bearish gap' }];
const toOpts = (list) => list.map((v) => ({ value: v, label: v }));

// The FPFVG itself: where it formed, how big it is, and what price did with it.
export default function SectionGap({ num, form, setField, derived }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-num">{num}</span>
        <span className="section-title">The FPFVG</span>
        <span className="section-sub">Times are New York time</span>
      </div>

      <div className="row">
        <div className="field">
          <label>Window</label>
          <PillGroup options={toOpts(FPFVG_WINDOWS)} value={form.gapWindow} onChange={(v) => setField('gapWindow', v)} />
        </div>
        <div className="field">
          <label>Direction</label>
          <PillGroup options={dir} value={form.gapDirection} onChange={(v) => setField('gapDirection', v)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="gapTop">Gap top</label>
          <input id="gapTop" type="number" step="any" value={form.gapTop} onChange={(e) => setField('gapTop', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="gapBottom">Gap bottom</label>
          <input id="gapBottom" type="number" step="any" value={form.gapBottom} onChange={(e) => setField('gapBottom', e.target.value)} />
        </div>
        <div className="field">
          <label>Gap size (calculated)</label>
          <input type="text" disabled value={fmt(derived.gapSize, 3)} />
        </div>
        <div className="field">
          <label>50% midpoint (calculated)</label>
          <input type="text" disabled value={fmt(derived.gapMid, 3)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="candle1Time">Candle 1 time</label>
          <input id="candle1Time" type="time" value={form.candle1Time} onChange={(e) => setField('candle1Time', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="candle1High">Candle 1 high</label>
          <input id="candle1High" type="number" step="any" value={form.candle1High} onChange={(e) => setField('candle1High', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="candle1Low">Candle 1 low</label>
          <input id="candle1Low" type="number" step="any" value={form.candle1Low} onChange={(e) => setField('candle1Low', e.target.value)} />
        </div>
        <div className="field">
          <label>Candle 1 range (calculated)</label>
          <input type="text" disabled value={fmt(derived.candle1Range, 3)} />
        </div>
      </div>

      <div className="field">
        <label>What did price do with the gap?</label>
        <PillGroup options={toOpts(GAP_STATUSES)} value={form.gapStatus} onChange={(v) => setField('gapStatus', v)} />
      </div>

      {(form.gapStatus === 'Retested - held' || form.gapStatus === 'Retested - inverted') && (
        <div className="row">
          <div className="field">
            <label htmlFor="firstReturnTime">First return to the gap</label>
            <input id="firstReturnTime" type="time" value={form.firstReturnTime} onChange={(e) => setField('firstReturnTime', e.target.value)} />
          </div>
          {form.gapStatus === 'Retested - inverted' && (
            <div className="field">
              <label htmlFor="invertedTime">Closed through it (IFVG formed)</label>
              <input id="invertedTime" type="time" value={form.invertedTime} onChange={(e) => setField('invertedTime', e.target.value)} />
            </div>
          )}
        </div>
      )}

      <div className="field">
        <label>Did price keep using the gap later in the day? (end-of-day review)</label>
        <PillGroup options={toOpts(REFERENCED_LATER)} value={form.referencedLater} onChange={(v) => setField('referencedLater', v)} />
      </div>
    </div>
  );
}
