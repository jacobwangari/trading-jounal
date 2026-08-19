import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { generateNarrative } from '../utils/generateNarrative.js';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';

const TIMEFRAME_ORDER = ['Weekly', 'Daily', '4H', '1H', '15m', '5m', '1m', 'Other'];

function groupByTimeframe(screenshots) {
  const groups = {};
  for (const s of screenshots || []) {
    if (!groups[s.timeframe]) groups[s.timeframe] = [];
    groups[s.timeframe].push(s);
  }
  return TIMEFRAME_ORDER.filter((tf) => groups[tf]?.length).map((tf) => ({ timeframe: tf, items: groups[tf] }));
}

function outcomeClass(o) {
  if (o === 'Win') return 'win';
  if (o === 'Loss') return 'loss';
  return 'notrade';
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

  const narrative = generateNarrative(entry);
  const timeframeGroups = groupByTimeframe(entry.screenshots);
  const r = entry.execution?.rMultiple;
  const rText = typeof r === 'number' ? (r >= 0 ? '+' : '') + r.toFixed(2) + 'R' : null;
  const rClass = r > 0 ? 'pos' : r < 0 ? 'neg' : '';

  return (
    <div className="shell">
      <Link to="/" className="btn-ghost" style={{ display: 'inline-block', marginBottom: 20, textDecoration: 'none' }}>
        &larr; Back to journal
      </Link>

      <div className="entry-top" style={{ marginBottom: 6 }}>
        <span className="entry-date">{entry.date?.slice(0, 10)}</span>
        <span className="entry-day">{entry.dayOfWeek}</span>
        {entry.pair && <span className="tag">{entry.pair}</span>}
        <span className={`tag ${outcomeClass(entry.outcome)}`}>{entry.outcome}</span>
        {entry.session && <span className="tag">{entry.session}</span>}
        {rText && <span className={`entry-r ${rClass}`}>{rText}</span>}
      </div>

      <div className="section">
        <div className="section-head">
          <span className="section-title">Summary</span>
        </div>
        <p style={{ lineHeight: 1.7, color: 'var(--text)' }}>{narrative}</p>
      </div>

      {timeframeGroups.length > 0 && (
        <div className="section">
          <div className="section-head">
            <span className="section-title">Chart screenshots</span>
          </div>
          {timeframeGroups.map((g) => (
            <div key={g.timeframe} style={{ marginBottom: 18 }}>
              <div className="tag" style={{ marginBottom: 10, display: 'inline-block' }}>{g.timeframe}</div>
              <div className="screenshot-grid">
                {g.items.map((s, i) => (
                  <figure key={s.url + i} className="screenshot-thumb" style={{ margin: 0 }}>
                    <img src={s.url} alt={`${g.timeframe} chart screenshot`} />
                    {s.caption && <figcaption style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 6 }}>{s.caption}</figcaption>}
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
