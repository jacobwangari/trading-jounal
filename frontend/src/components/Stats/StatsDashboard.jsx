import { useEffect } from 'react';
import PerformanceMetrics from './PerformanceMetrics.jsx';
import WinRateChart from './WinRateChart.jsx';
import CountList from './CountList.jsx';
import GapRetestTable from './GapRetestTable.jsx';
import DailyTable from './DailyTable.jsx';
import LoadingSpinner from '../Common/LoadingSpinner.jsx';

// Each bar reads: win rate · decided trades · average R.
export default function StatsDashboard({ stats, fetchStats }) {
  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!stats) return <LoadingSpinner label="Crunching numbers…" />;
  const b = stats.breakdown || {};

  return (
    <div>
      <PerformanceMetrics stats={stats} />

      <h3 className="group-title">The model</h3>
      <GapRetestTable rows={stats.gapRetest} />
      <WinRateChart title="By FPFVG window" groups={b.byWindow} />
      <WinRateChart title="FPFVG vs IFVG trades" groups={b.byTradeKind} />
      <WinRateChart title="Narrative alignment" groups={b.byAligned} hint="does the narrative add edge?" />
      <WinRateChart title="What price did with the gap" groups={b.byGapStatus} />
      <WinRateChart title="Gap direction" groups={b.byGapDirection} />
      <WinRateChart title="Trade of the day" groups={b.byTradeNumber} />
      <WinRateChart title="Levels taken before the gap" groups={b.bySweptLevel} hint="a trade counts under each level it lists" />

      <h3 className="group-title">Entry &amp; exit</h3>
      <WinRateChart title="Where in the gap you entered" groups={b.byQuadrant} hint="Q1 = bottom quarter, Q4 = top quarter" />
      <WinRateChart title="Inside vs outside the gap" groups={b.byInsideGap} />
      <WinRateChart title="Stop placement" groups={b.byStopType} />
      <WinRateChart title="Target type" groups={b.byTargetKind} />
      <WinRateChart title="How trades ended" groups={b.byExitReason} />

      <h3 className="group-title">Conditions</h3>
      <WinRateChart title="EIA report days" groups={b.byEia} />
      <WinRateChart title="News days" groups={b.byNews} />
      <WinRateChart title="Day of week" groups={b.byDay} />
      <WinRateChart title="Session" groups={b.bySession} />
      <WinRateChart title="Daily bias" groups={b.byHtfBias} />
      <WinRateChart title="Trading pair" groups={b.byPair} />

      <h3 className="group-title">Discipline</h3>
      <WinRateChart title="Followed the rules vs broke one" groups={b.byRules} />
      <WinRateChart title="FPFVG only vs backed by another model" groups={b.byOtherModel} />
      <WinRateChart title="Emotional state" groups={b.byEmotion} />
      <WinRateChart title="Setup quality" groups={b.byQuality} />
      <CountList title="Why no trade?" items={stats.noTradeReasons} />
      <CountList title="Rules broken" items={stats.ruleBreaks} />
      <DailyTable rows={stats.daily} />
    </div>
  );
}
