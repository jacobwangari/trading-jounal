// How often does price actually come back to the gap? One row per FPFVG window.
const pct = (v) => (v === null || v === undefined ? '—' : `${Math.round(v * 100)}%`);

export default function GapRetestTable({ rows }) {
  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">Does price come back to the gap?</span>
        <span className="section-sub">each gap counted once</span>
      </div>
      {!rows || rows.length === 0 ? (
        <p className="hint" style={{ margin: 0 }}>Log the gap&rsquo;s status on each entry to see this.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Window</th><th>Gaps</th><th>Retested</th><th>Held</th><th>Inverted</th><th>Never returned</th><th>Referenced later</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.window}>
                  <td>{r.window}</td>
                  <td>{r.gaps}</td>
                  <td>{pct(r.retestRate)}</td>
                  <td>{r.held}</td>
                  <td>{r.inverted}</td>
                  <td>{r.notRetested}</td>
                  <td>{r.referencedYes} yes / {r.referencedNo} no</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
