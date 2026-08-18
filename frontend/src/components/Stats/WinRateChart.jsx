// Renders one "win rate by X" breakdown as simple CSS bars.
// `groups` comes straight from the backend aggregation (utils/analytics.js),
// each item shaped { label, n, rate }.
export default function WinRateChart({ title, groups }) {
  const filtered = (groups || []).filter((g) => g.label != null && g.n > 0);

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">{title}</span>
      </div>
      {filtered.length === 0 ? (
        <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Not enough decided trades yet.</p>
      ) : (
        filtered.map((g) => {
          const pct = g.rate == null ? 0 : Math.round(g.rate * 100);
          return (
            <div className="bar-row" key={g.label}>
              <div className="bar-label">{g.label}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="bar-val">{g.rate == null ? 'n/a' : `${pct}% (${g.n})`}</div>
            </div>
          );
        })
      )}
    </div>
  );
}
