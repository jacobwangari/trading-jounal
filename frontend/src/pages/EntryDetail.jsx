import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { generateNarrative } from '../utils/generateNarrative.js';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import { SCREENSHOT_TIMEFRAMES } from '../constants.js';

const TIMEFRAME_ORDER = ['Weekly', 'Daily', '4H', '1H', '15m', '5m', '1m', 'Other'];

function groupByTimeframe(screenshots) {
  const groups = {};
  for (const s of screenshots || []) (groups[s.timeframe] = groups[s.timeframe] || []).push(s);
  return TIMEFRAME_ORDER.filter((tf) => groups[tf]?.length && SCREENSHOT_TIMEFRAMES.includes(tf)).map((tf) => ({ timeframe: tf, items: groups[tf] }));
}

const outcomeClass = (o) => (o === 'Win' ? 'win' : o === 'Loss' ? 'loss' : 'notrade');
const has = (v) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0);
const yn = (v) => (v === true ? 'Yes' : v === false ? 'No' : null);
const nr = (v, dp = 2) => (typeof v === 'number' ? +v.toFixed(dp) : null);
const rr = (v) => (typeof v === 'number' ? `${v >= 0 ? '+' : ''}${v.toFixed(2)}R` : null);

// Every recorded fact, grouped. Anything you didn't fill in is simply left out.
function buildFacts(e) {
  const g = e.fpfvg || {}, x = e.execution || {}, t = e.target || {}, c = e.context || {}, tr = e.trade || {}, n = e.narrative || {};
  const gap = [
    ['Window', g.window], ['Direction', g.direction],
    ['Top / bottom', has(g.top) && has(g.bottom) ? `${g.top} / ${g.bottom}` : null],
    ['Size', nr(g.size, 5)], ['Midpoint', g.mid],
    ['Candle 1', g.candle1Time], ['Candle 1 range', nr(g.candle1Range, 5)],
    ['Status', g.status], ['First return', g.firstReturnTime], ['Inverted at', g.invertedTime],
    ['Referenced later', g.referencedLater]
  ];
  const trade = [
    ['Type', tr.kind], ['Trade of the day', tr.numberOfDay], ['Other model', tr.backedByOtherModel ? tr.otherModel || 'Yes' : null],
    ['Direction', x.direction], ['Entry', has(x.entryPrice) ? `${x.entryPrice}${x.entryTime ? ` @ ${x.entryTime}` : ''}` : null],
    ['Position in gap', has(x.entryPositionPct) ? `${nr(x.entryPositionPct, 0)}%${x.entryQuadrant ? ` (Q${x.entryQuadrant})` : ' (outside)'}` : null],
    ['Stop', has(x.stopPrice) ? `${x.stopPrice}${x.stopType ? ` · ${x.stopType}` : ''}` : null], ['Stop distance', nr(x.stopDistance, 5)],
    ['Exit', has(x.exitPrice) ? `${x.exitPrice}${x.exitTime ? ` @ ${x.exitTime}` : ''}` : null],
    ['Exit reason', e.exitReason], ['Time in trade', has(x.holdMinutes) ? `${x.holdMinutes} min` : null],
    ['Closed by 11:30', yn(x.closedBy1130)], ['Lots', x.positionSize], ['Spread', x.spread], ['Commission', x.commission],
    ['P&L (KSh)', x.pnlKsh]
  ];
  const result = [
    ['R multiple', rr(x.rMultiple)], ['Planned R:R', has(x.plannedRR) ? `${x.plannedRR}:1` : null],
    ['MFE', rr(x.mfe)], ['MAE', rr(x.mae)],
    ['Target', t.kind ? `${t.kind}${t.level ? ` · ${t.level}` : ''}${has(t.price) ? ` @ ${t.price}` : ''}` : null],
    ['Target reached', yn(t.reached)], ['Setup quality', e.setupQuality ? `${e.setupQuality}/5` : null], ['Emotion', e.emotion],
    ['Rules followed', yn(e.rules?.followed)], ['Rules broken', e.rules?.breaks?.join(', ')]
  ];
  const context = [
    ['Daily bias', e.htfBias], ['Narrative aligned', yn(n.aligned)], ['Levels taken', n.sweptLevels?.join(', ')],
    ['EIA day', c.eiaDay ? 'Yes' : null], ['High-impact news', c.newsDay ? 'Yes' : null], ['Low liquidity', c.lowLiquidity ? 'Yes' : null],
    ['Level swept', e.liquidity?.levelSwept], ['Judas swing', yn(e.liquidity?.judasSwingPresent)],
    ['Displacement', yn(e.liquidity?.displacementPresent)], ['Structure break', yn(e.liquidity?.structureBreakConfirmed)]
  ];
  return [['Context & narrative', context], ['The gap', gap], ['Trade', trade], ['Result', result]]
    .map(([title, rows]) => [title, rows.filter(([, v]) => has(v))])
    .filter(([, rows]) => rows.length);
}

export default function EntryDetail() {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.get(`/entries/${id}`)
      .then(({ data }) => { if (!cancelled) setEntry(data.entry); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="shell"><LoadingSpinner label="Loading entry…" /></div>;
  if (error || !entry) {
    return (
      <div className="shell">
        <p className="auth-error">{error || 'Entry not found.'}</p>
        <Link to="/">&larr; Back to journal</Link>
      </div>
    );
  }

  const facts = buildFacts(entry);
  const groups = groupByTimeframe(entry.screenshots);
  const r = entry.execution?.rMultiple;
  const rText = typeof r === 'number' ? `${r >= 0 ? '+' : ''}${r.toFixed(2)}R` : null;

  return (
    <div className="shell">
      <Link to="/" className="btn-link" style={{ marginBottom: 20 }}>&larr; Back to journal</Link>

      <div className="entry-top" style={{ marginBottom: 6 }}>
        <span className="entry-date">{entry.date?.slice(0, 10)}</span>
        <span className="entry-day">{entry.dayOfWeek}</span>
        {entry.pair && <span className="tag">{entry.pair}</span>}
        {entry.fpfvg?.window && <span className="tag">FPFVG {entry.fpfvg.window}</span>}
        {entry.trade?.kind === 'IFVG' && <span className="tag">IFVG</span>}
        <span className={`tag ${outcomeClass(entry.outcome)}`}>{entry.outcome}</span>
        {rText && <span className={`entry-r ${r > 0 ? 'pos' : r < 0 ? 'neg' : ''}`}>{rText}</span>}
      </div>

      <div className="section">
        <div className="section-head"><span className="section-title">Summary</span></div>
        <p style={{ lineHeight: 1.7, color: 'var(--text)', margin: 0 }}>{generateNarrative(entry)}</p>
      </div>

      {facts.length > 0 && (
        <div className="section">
          <div className="section-head"><span className="section-title">Recorded data</span></div>
          <div className="facts">
            {facts.map(([title, rows]) => (
              <div key={title}>
                <div className="facts-title">{title}</div>
                <dl className="kv">
                  {rows.map(([k, v]) => (<div key={k} className="kv-row"><dt>{k}</dt><dd>{String(v)}</dd></div>))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      )}

      {groups.length > 0 && (
        <div className="section">
          <div className="section-head"><span className="section-title">Chart screenshots</span></div>
          {groups.map((g) => (
            <div key={g.timeframe} style={{ marginBottom: 18 }}>
              <div className="tag" style={{ marginBottom: 10, display: 'inline-block' }}>{g.timeframe}</div>
              <div className="screenshot-grid">
                {g.items.map((s, i) => (
                  <figure key={s.url + i} className="screenshot-thumb" style={{ margin: 0 }}>
                    <img src={s.url} alt={`${g.timeframe} ${s.stage || ''} chart screenshot`} />
                    <figcaption style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 6 }}>
                      {s.stage || 'Setup'}{s.caption ? ` · ${s.caption}` : ''}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
