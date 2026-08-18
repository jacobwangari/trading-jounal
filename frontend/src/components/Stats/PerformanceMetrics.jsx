export default function PerformanceMetrics({ stats }) {
  if (!stats) return null;

  const winRate = stats.winRate == null ? '—' : Math.round(stats.winRate * 100) + '%';
  const avgR = stats.avgR == null ? '—' : (stats.avgR >= 0 ? '+' : '') + stats.avgR.toFixed(2) + 'R';
  const avgRClass = stats.avgR > 0 ? 'pos' : stats.avgR < 0 ? 'neg' : '';

  return (
    <div className="stat-grid">
      <div className="stat-card">
        <div className="v">{stats.tradesLogged ?? 0}</div>
        <div className="l">Trades logged</div>
      </div>
      <div className="stat-card">
        <div className="v">{winRate}</div>
        <div className="l">Win rate</div>
      </div>
      <div className="stat-card">
        <div className={`v ${avgRClass}`}>{avgR}</div>
        <div className="l">Avg R (expectancy)</div>
      </div>
      <div className="stat-card">
        <div className="v">{stats.noTradeDays ?? 0}</div>
        <div className="l">No-trade days</div>
      </div>
    </div>
  );
}
