import { useEffect } from 'react';
import PerformanceMetrics from './PerformanceMetrics.jsx';
import WinRateChart from './WinRateChart.jsx';
import LoadingSpinner from '../Common/LoadingSpinner.jsx';

export default function StatsDashboard({ stats, fetchStats }) {
  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!stats) return <LoadingSpinner label="Crunching numbers…" />;

  return (
    <div>
      <PerformanceMetrics stats={stats} />
      <WinRateChart title="Win rate by trading pair" groups={stats.breakdown.byPair} />
      <WinRateChart title="Win rate by day of week" groups={stats.breakdown.byDay} />
      <WinRateChart title="Win rate by session" groups={stats.breakdown.bySession} />
      <WinRateChart title="Win rate by HTF bias" groups={stats.breakdown.byHtfBias} />
      <WinRateChart title="Win rate by setup quality" groups={stats.breakdown.byQuality} />
    </div>
  );
}
