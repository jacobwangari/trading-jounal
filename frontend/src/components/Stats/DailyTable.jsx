import { fmtR } from '../../utils/derive.js';

// Day by day, newest first, with the model's own limits flagged.
export default function DailyTable({ rows }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">Day by day</span>
        <span className="section-sub">last 31 days</span>
      </div>
      {!rows || rows.length === 0 ? (
        <p className="hint" style={{ margin: 0 }}>No days logged yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Date</th><th>Day</th><th>Trades</th><th>W / L</th><th>R</th><th>KSh</th><th>Flags</th></tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.date}>
                  <td className="mono">{d.date}</td>
                  <td>{d.dayOfWeek ? d.dayOfWeek.slice(0, 3) : ''}</td>
                  <td>{d.trades}{d.noTrade ? ` (+${d.noTrade} no-trade)` : ''}</td>
                  <td>{d.wins} / {d.losses}</td>
                  <td className={d.rSum > 0 ? 'pos' : d.rSum < 0 ? 'neg' : ''}>{d.rSum === null ? '—' : fmtR(d.rSum)}</td>
                  <td className={d.pnlKsh > 0 ? 'pos' : d.pnlKsh < 0 ? 'neg' : ''}>{d.pnlKsh === null ? '—' : d.pnlKsh}</td>
                  <td>
                    {d.overTrades && <span className="badge bad">over 4 trades</span>}
                    {d.tradedAfterLimit && <span className="badge bad">traded after the loss limit</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
