// Simple "label — count" bars (no-trade reasons, rule breaks).
export default function CountList({ title, items, hint }) {
  const rows = items || [];
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">{title}</span>
        {hint && <span className="section-sub">{hint}</span>}
      </div>
      {rows.length === 0 ? (
        <p className="hint" style={{ margin: 0 }}>Nothing logged for this yet.</p>
      ) : (
        rows.map((r) => (
          <div className="bar-row" key={r.label}>
            <div className="bar-label wide" title={r.label}>{r.label}</div>
            <div className="bar-track"><div className="bar-fill neutral" style={{ width: `${(r.count / max) * 100}%` }} /></div>
            <div className="bar-val">{r.count}</div>
          </div>
        ))
      )}
    </div>
  );
}
