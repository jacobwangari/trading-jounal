function outcomeClass(o) {
  if (o === 'Win') return 'win';
  if (o === 'Loss') return 'loss';
  return 'notrade';
}

export default function EntryCard({ entry, onDelete }) {
  const r = entry.execution?.rMultiple;
  const rText = typeof r === 'number' ? (r >= 0 ? '+' : '') + r.toFixed(2) + 'R' : null;
  const rClass = r > 0 ? 'pos' : r < 0 ? 'neg' : '';

  return (
    <div className="entry-card">
      <div className="entry-top">
        <span className="entry-date">{entry.date?.slice(0, 10)}</span>
        <span className="entry-day">{entry.dayOfWeek}</span>
        <span className={`tag ${outcomeClass(entry.outcome)}`}>{entry.outcome}</span>
        {entry.session && <span className="tag">{entry.session}</span>}
        {rText && <span className={`entry-r ${rClass}`}>{rText}</span>}
      </div>

      <div className="entry-body">
        {entry.thesis && <div className="entry-thesis">&ldquo;{entry.thesis}&rdquo;</div>}
        {entry.notes && <div>{entry.notes}</div>}
        <div className="entry-meta">
          {entry.htfBias && <span><b>HTF</b> {entry.htfBias}</span>}
          {entry.liquidity?.levelSwept && <span><b>Level</b> {entry.liquidity.levelSwept}</span>}
          {entry.entryZone?.type && <span><b>Zone</b> {entry.entryZone.type}</span>}
          {entry.emotion && <span><b>State</b> {entry.emotion}</span>}
          {entry.setupQuality && <span><b>Quality</b> {entry.setupQuality}/5</span>}
          {entry.execution?.deviation && <span><b>Deviation</b> {entry.execution.deviation}</span>}
        </div>
      </div>

      <div className="entry-foot">
        <button type="button" className="btn-ghost btn-danger" onClick={() => onDelete(entry._id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
