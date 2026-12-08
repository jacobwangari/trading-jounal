import { fmtR } from '../../utils/derive.js';

// One "win rate by X" breakdown as CSS bars. `groups` comes from the backend
// (utils/analytics.js), each item { label, trades, n, rate, avgR }.
export default function WinRateChart({ title, groups, hint }) {
  const rows = (groups || []).filter((g) => g.label != null && g.trades > 0);
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">{title}</span>
        {hint && <span className="section-sub">{hint}</span>}
      </div>
      {rows.length === 0 ? (
        <p className="hint" style={{ margin: 0 }}>Nothing logged for this yet.</p>
      ) : (
        rows.map((g) => {
          const pct = g.rate == null ? 0 : Math.round(g.rate * 100);
          return (
            <div className="bar-row" key={g.label}>
              <div className="bar-label" title={String(g.label)}>{g.label}</div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
              <div className="bar-val">
                {g.rate == null ? 'n/a' : `${pct}%`} · {g.n} · {fmtR(g.avgR)}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
