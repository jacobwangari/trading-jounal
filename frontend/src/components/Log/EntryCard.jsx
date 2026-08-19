import { useNavigate } from 'react-router-dom';

function outcomeClass(o) {
  if (o === 'Win') return 'win';
  if (o === 'Loss') return 'loss';
  return 'notrade';
}

export default function EntryCard({ entry, onDelete }) {
  const navigate = useNavigate();
  const r = entry.execution?.rMultiple;
  const rText = typeof r === 'number' ? (r >= 0 ? '+' : '') + r.toFixed(2) + 'R' : null;
  const rClass = r > 0 ? 'pos' : r < 0 ? 'neg' : '';
  const shotCount = entry.screenshots?.length || 0;

  function openDetail() {
    navigate(`/entries/${entry._id}`);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openDetail();
    }
  }

  return (
    <div
      className="entry-card entry-card-clickable"
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={handleKeyDown}
    >
      <div className="entry-top">
        <span className="entry-date">{entry.date?.slice(0, 10)}</span>
        <span className="entry-day">{entry.dayOfWeek}</span>
        {entry.pair && <span className="tag">{entry.pair}</span>}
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
          {shotCount > 0 && <span><b>Screenshots</b> {shotCount}</span>}
        </div>
      </div>

      <div className="entry-foot">
        <button
          type="button"
          className="btn-ghost btn-danger"
          onClick={(e) => { e.stopPropagation(); onDelete(entry._id); }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
