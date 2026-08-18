import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Owns entries + stats state and the CRUD calls, so components
// (EntryForm, LogView, StatsDashboard) just call these functions
// and re-render off shared state instead of each fetching independently.
export function useEntries() {
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEntries = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get('/entries', { params });
      setEntries(data.entries);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/entries/stats');
      setStats(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const createEntry = useCallback(async (payload) => {
    const { data } = await api.post('/entries', payload);
    setEntries((prev) => [data.entry, ...prev]);
    return data.entry;
  }, []);

  const deleteEntry = useCallback(async (id) => {
    await api.delete(`/entries/${id}`);
    setEntries((prev) => prev.filter((e) => e._id !== id));
  }, []);

  useEffect(() => {
    fetchEntries();
    fetchStats();
  }, [fetchEntries, fetchStats]);

  return { entries, stats, loading, error, fetchEntries, fetchStats, createEntry, deleteEntry };
}
