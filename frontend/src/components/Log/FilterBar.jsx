const OUTCOMES = ['Win', 'Loss', 'Breakeven', 'No Trade'];
const SESSIONS = ['Asian range', 'London open', 'New York open', 'New York AM', 'London close', 'Other'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function FilterBar({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="filters" style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
      <input
        type="text"
        value={filters.pair}
        onChange={set('pair')}
        placeholder="Filter by pair (e.g. US100)"
        style={{ width: 'auto', minWidth: 160 }}
      />
      <select value={filters.outcome} onChange={set('outcome')} style={{ width: 'auto', minWidth: 140 }}>
        <option value="">All outcomes</option>
        {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
      </select>
      <select value={filters.session} onChange={set('session')} style={{ width: 'auto', minWidth: 140 }}>
        <option value="">All sessions</option>
        {SESSIONS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select value={filters.dayOfWeek} onChange={set('dayOfWeek')} style={{ width: 'auto', minWidth: 140 }}>
        <option value="">All days</option>
        {DAYS.map((d) => <option key={d}>{d}</option>)}
      </select>
    </div>
  );
}
