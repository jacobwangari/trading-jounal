import { OUTCOMES, SESSIONS, DAYS, FPFVG_WINDOWS, TRADE_KINDS } from '../../constants.js';

const sel = { width: 'auto', minWidth: 130 };

export default function FilterBar({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const options = (placeholder, list, key) => (
    <select value={filters[key]} onChange={set(key)} style={sel}>
      <option value="">{placeholder}</option>
      {list.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="filters" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <input type="text" value={filters.pair} onChange={set('pair')} placeholder="Pair (e.g. USOIL)" style={{ width: 'auto', minWidth: 150 }} />
      {options('All outcomes', OUTCOMES, 'outcome')}
      {options('All windows', FPFVG_WINDOWS, 'window')}
      {options('FPFVG + IFVG', TRADE_KINDS, 'kind')}
      {options('All sessions', SESSIONS, 'session')}
      {options('All days', DAYS, 'dayOfWeek')}
    </div>
  );
}
