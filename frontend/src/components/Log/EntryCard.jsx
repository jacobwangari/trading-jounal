import { useNavigate } from 'react-router-dom';

const outcomeClass = (o) => (o === 'Win' ? 'win' : o === 'Loss' ? 'loss' : 'notrade');
const yn = (v, yes, no) => (v === true ? yes : v === false ? no : null);

export default function EntryCard({ entry, onDelete }) {
  const navigate = useNavigate();
  const ex = entry.execution || {};
  const r = ex.rMultiple;
  const rText = typeof r === 'number' ? (r >= 0 ? '+' : '') + r.toFixed(2) + 'R' : null;
  const rClass = r > 0 ? 'pos' : r < 0 ? 'neg' : '';
  const shots = entry.screenshots?.length || 0;
  const g = entry.fpfvg || {};
  const breaks = entry.rules?.breaks?.length || 0;

  const open = () => navigate(`/entries/${entry._id}`);
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  };

  const meta = [
    entry.htfBias && ['Bias', entry.htfBias],
    yn(entry.narrative?.aligned, ['Narrative', 'aligned'], ['Narrative', 'not aligned']),
    g.status && ['Gap', g.status],
    ex.entryQuadrant && ['Entry', `Q${ex.entryQuadrant} of gap`],
    ex.entryInsideGap === false && ['Entry', 'outside the gap'],
    entry.exitReason && ['Exit', entry.exitReason],
    entry.noTradeReason && ['Reason', entry.noTradeReason],
    entry.setupQuality && ['Quality', `${entry.setupQuality}/5`],
    entry.emotion && ['State', entry.emotion],
    breaks > 0 && ['Rules broken', breaks],
    shots > 0 && ['Screenshots', shots]
  ].filter(Boolean);

  return (
    <div className="entry-card entry-card-clickable" role="button" tabIndex={0} onClick={open} onKeyDown={onKey}>
      <div className="entry-top">
        <span className="entry-date">{entry.date?.slice(0, 10)}</span>
        <span className="entry-day">{entry.dayOfWeek}</span>
        {entry.pair && <span className="tag">{entry.pair}</span>}
        {g.window && <span className="tag">FPFVG {g.window}{g.direction ? ` · ${g.direction}` : ''}</span>}
        {entry.trade?.kind === 'IFVG' && <span className="tag">IFVG</span>}
        {entry.trade?.numberOfDay && <span className="tag">Trade {entry.trade.numberOfDay}</span>}
        <span className={`tag ${outcomeClass(entry.outcome)}`}>{entry.outcome}</span>
        {rText && <span className={`entry-r ${rClass}`}>{rText}</span>}
      </div>

      <div className="entry-body">
        {entry.thesis && <div className="entry-thesis">&ldquo;{entry.thesis}&rdquo;</div>}
        {entry.lesson && <div>Lesson: {entry.lesson}</div>}
        <div className="entry-meta">
          {meta.map(([k, v]) => <span key={k + v}><b>{k}</b> {v}</span>)}
        </div>
      </div>

      <div className="entry-foot">
        <button type="button" className="btn-ghost btn-danger" onClick={(e) => { e.stopPropagation(); onDelete(entry._id); }}>
          Delete
        </button>
      </div>
    </div>
  );
}
