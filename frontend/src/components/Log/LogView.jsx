import { useEffect, useState } from 'react';
import FilterBar from './FilterBar.jsx';
import EntryCard from './EntryCard.jsx';
import LoadingSpinner from '../Common/LoadingSpinner.jsx';

export default function LogView({ entries, loading, fetchEntries, deleteEntry }) {
  const [filters, setFilters] = useState({ outcome: '', session: '', dayOfWeek: '', pair: '', window: '', kind: '' });

  useEffect(() => {
    // debounce so typing in the pair box isn't one request per keystroke
    const handle = setTimeout(() => fetchEntries(filters), 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  async function handleDelete(id) {
    if (!confirm('Delete this entry? This cannot be undone.')) return;
    await deleteEntry(id);
  }

  return (
    <div>
      <div className="toolbar">
        <FilterBar filters={filters} onChange={setFilters} />
        <a className="btn-link" href="/api/entries/export.csv" download>Export CSV</a>
      </div>
      {loading ? (
        <LoadingSpinner label="Loading entries…" />
      ) : entries.length === 0 ? (
        <div className="empty">
          <div className="big">No entries yet</div>
          Log today&rsquo;s session in the New Entry tab.
        </div>
      ) : (
        entries.map((e) => <EntryCard key={e._id} entry={e} onDelete={handleDelete} />)
      )}
    </div>
  );
}
