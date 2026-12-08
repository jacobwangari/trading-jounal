import { fmtR } from '../../utils/derive.js';

const pct = (v) => (v === null || v === undefined ? '—' : `${Math.round(v * 100)}%`);
const tone = (v) => (v > 0 ? 'pos' : v < 0 ? 'neg' : '');

export default function PerformanceMetrics({ stats }) {
  if (!stats) return null;
  const cards = [
    ['Trades logged', stats.tradesLogged ?? 0],
    ['Win rate', pct(stats.winRate)],
    ['Avg R (expectancy)', fmtR(stats.avgR), tone(stats.avgR)],
    ['Profit factor', stats.profitFactor ?? '—'],
    ['Avg win / avg loss', `${fmtR(stats.avgWinR)} / ${fmtR(stats.avgLossR)}`],
    ['Total P&L (KSh)', stats.totalPnlKsh === null ? '—' : `${stats.totalPnlKsh >= 0 ? '+' : ''}${stats.totalPnlKsh}`, tone(stats.totalPnlKsh)],
    ['Longest losing streak', stats.maxConsecutiveLosses ?? 0],
    ['No-trade days', stats.noTradeDays ?? 0],
    ['Avg planned R:R', stats.avgPlannedRR === null ? '—' : `${stats.avgPlannedRR} : 1`],
    ['Avg MFE / MAE', `${fmtR(stats.avgMfe)} / ${fmtR(stats.avgMae)}`],
    ['Avg time in trade', stats.avgHoldMinutes === null ? '—' : `${stats.avgHoldMinutes} min`],
    ['Closed by 11:30', pct(stats.pctClosedBy1130)],
    ['Entries inside the gap', pct(stats.pctEntryInsideGap)],
    ['Followed all rules', pct(stats.pctFollowedRules)]
  ];
  return (
    <div className="stat-grid">
      {cards.map(([label, value, cls]) => (
        <div className="stat-card" key={label}>
          <div className={`v small ${cls || ''}`}>{value}</div>
          <div className="l">{label}</div>
        </div>
      ))}
    </div>
  );
}
